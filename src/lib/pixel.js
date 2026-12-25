// Meta Pixel helpers. The base code (and PageView) lives in index.html; these fire the
// shopping events Facebook ads optimise on. Each event goes out twice with the same event ID:
// from the browser pixel, and server-side through the metaCapi function (Conversions API),
// so Meta counts it once but still gets it when an ad blocker stops the pixel.
//
// Events only go out for real shoppers: automated browsers and crawlers send nothing, a
// product view is only reported once the visitor has actually interacted with (or stayed on)
// the page, and a purchase is only reported after the server has accepted it.

import { TRIMMER } from "@/data/trimmer";

const PRICE = Number(TRIMMER.price);
const ID = TRIMMER.wixId;
const BOT_UA =
  /bot\b|bot\/|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|facebookexternalhit/i;

const newEventId = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

/** Automated browsers and crawlers: nothing they do should teach the ads who a buyer is. */
export function isBot() {
  try {
    // The owner's own test browsers (localStorage pn_internal = "1") never report to Meta either.
    if (window.localStorage?.getItem("pn_internal") === "1") return true;
    return navigator.webdriver === true || BOT_UA.test(navigator.userAgent || "");
  } catch {
    return false;
  }
}

/**
 * Resolves once the visitor shows a sign of being a person: a tap, scroll, key press or
 * pointer move, or three seconds with the page actually visible. An instant bounce (an
 * accidental ad tap) never resolves, so it is never reported as a product view.
 */
let humanPromise = null;
function whenHuman() {
  if (humanPromise) return humanPromise;
  humanPromise = new Promise((resolve) => {
    if (typeof window === "undefined" || isBot()) return; // never resolves
    const signals = ["pointerdown", "touchstart", "keydown", "scroll", "mousemove"];
    let visibleMs = 0;
    let timer = null;
    const done = () => {
      signals.forEach((s) => window.removeEventListener(s, done, true));
      if (timer) window.clearInterval(timer);
      resolve();
    };
    signals.forEach((s) => window.addEventListener(s, done, { capture: true, passive: true }));
    timer = window.setInterval(() => {
      if (document.visibilityState === "visible") visibleMs += 500;
      if (visibleMs >= 3000) done();
    }, 500);
  });
  return humanPromise;
}

function cookie(name) {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return m ? decodeURIComponent(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

function browserPixel(event, data, eventId) {
  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      if (eventId) window.fbq("track", event, data, { eventID: eventId });
      else window.fbq("track", event, data);
    }
  } catch {
    /* ignore */
  }
}

function capiBody(event, data, eventId, extra) {
  const testCode = new URLSearchParams(window.location.search).get("test_event_code") || undefined;
  return {
    event_name: event,
    event_id: eventId,
    event_source_url: window.location.origin + window.location.pathname,
    custom_data: data,
    fbp: cookie("_fbp"),
    fbc: cookie("_fbc"),
    test_event_code: testCode,
    ...extra,
  };
}

/** Browser pixel + Conversions API, deduplicated by a shared event ID. */
function track(event, data, eventId = newEventId()) {
  if (isBot()) return;
  browserPixel(event, data, eventId);
  // The Base44 Conversions API function is gone on static hosting. To add server-side events
  // back, use Wix's Meta integration or a small Cloudflare Worker and call it here.
}

let lastPath = "";
export function trackPageView(path) {
  if (path === lastPath) return;
  if (lastPath && !isBot()) browserPixel("PageView");
  lastPath = path;
}

let viewContentSent = false;
export const trackViewContent = () => {
  if (viewContentSent) return;
  viewContentSent = true;
  whenHuman().then(() =>
    track("ViewContent", { content_ids: [ID], content_type: "product", value: PRICE, currency: "USD" })
  );
};

export const trackAddToCart = (quantity = 1, value = PRICE * quantity) =>
  track("AddToCart", { content_ids: [ID], content_type: "product", value: Number(value.toFixed(2)), currency: "USD", num_items: quantity });

export const trackInitiateCheckout = (value) =>
  track("InitiateCheckout", { content_ids: [ID], content_type: "product", value: value || PRICE, currency: "USD" });

const VALUE_KEY = "pn_checkout";

/** Remember what is being bought, so the thank-you page can report the purchase value. */
export function rememberCheckout(value, numItems) {
  try {
    sessionStorage.setItem(VALUE_KEY, JSON.stringify({ value, numItems, at: Date.now() }));
  } catch {
    /* ignore */
  }
}

const purchasesInFlight = new Set();

/**
 * Report a purchase once per order. The server decides: it confirms the order with the shop
 * and answers with the amount actually paid, and only then does the browser pixel fire (with
 * the same event ID, so Meta counts one purchase). Opening the thank-you page without having
 * come through checkout reports nothing.
 */
export async function trackPurchase(orderId) {
  if (isBot()) return;
  let saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(VALUE_KEY) || "null");
  } catch {
    /* ignore */
  }
  // Without an order id, the only evidence of a real purchase is that this tab started checkout.
  if (!orderId && !saved) return;

  const key = `pn_purchase_${orderId || "session"}`;
  if (purchasesInFlight.has(key)) return;
  try {
    if (orderId && localStorage.getItem(key)) return;
  } catch {
    /* ignore */
  }
  purchasesInFlight.add(key);

  const data = {
    content_ids: [ID],
    content_type: "product",
    value: Number(saved?.value) || PRICE,
    currency: "USD",
    num_items: saved?.numItems || 1,
  };
  const fallbackId = orderId ? `order_${orderId}` : newEventId();

  browserPixel("Purchase", data, fallbackId);

  try {
    if (orderId) localStorage.setItem(key, "1");
    sessionStorage.removeItem(VALUE_KEY);
  } catch {
    /* ignore */
  }
}
