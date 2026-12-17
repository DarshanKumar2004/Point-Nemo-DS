import { wixApiRequest } from "./wix-client.js";

// Data model reference: see INSTRUCTIONS.md
// Product shape (for addToCart): see wix-store-catalog.js

// Stores app id — required inside catalogReference for store products.
const STORES_APP_ID = "215238eb-22a5-4c36-9e7b-e7c08025e04e";

/**
 * Wix eCom Cart V2 — key fields for building a cart UI.
 * Full model: https://dev.wix.com/docs/api-reference/business-solutions/e-commerce/purchase-flow/cart-v2/get-current-cart.md
 *
 *   id {string} — the cart id IS the checkout id (currency lives under businessInfo.currencyCode / customerInfo.currencyCode, not at the cart root),
 *   lineItems[].id {string} — lineItemId for update/remove (NOT catalogItemId),
 *   lineItems[].quantityInfo.confirmedQuantity {number},
 *   lineItems[].source.catalogReference.catalogItemId {string} — NOT top-level in V2,
 *   lineItems[].name.original {string},
 *   lineItems[].pricing.unitPrice {ConvertedMoney} — per-unit price after discounts,
 *   lineItems[].pricing.totalPrice {ConvertedMoney} — line total after discounts,
 *     ConvertedMoney is { amount, convertedAmount } with NO formatted string — `amount` is in the
 *     site currency, `convertedAmount` in the display currency; format the number client-side.
 *   lineItems[].attributes.descriptionLines {array} — human-readable option/modifier labels:
 *     [{ name: { original }, plainText: { original } OR colorInfo: { original, code } }],
 *   lineItems[].attributes.image {object} — { id, url, height, width, altText } (use .url),
 *   lineItems[].status {string} — "IN_STOCK"|"PARTIALLY_IN_STOCK"|"OUT_OF_STOCK"|"REMOVED_FROM_CATALOG"
 */

/**
 * Add a product to the visitor's current cart.
 *
 * For products with options (variants), pass the chosen variantId — resolve it from
 * product.variantsInfo.variants (from getProductBySlug) by matching the buyer's selected
 * option choices to variant.choices[].optionChoiceIds.
 *
 * For products with modifiers:
 *   - TEXT_CHOICES: pass modifierChoices: { [modifier.key]: choiceKey }
 *   - FREE_TEXT: pass customTextFields: { [modifier.freeTextSettings.key]: userInput }
 *   Mandatory modifiers (modifier.mandatory === true) MUST be included.
 *
 * Throws on out-of-stock so the buyer can't reach checkout with an unbuyable line.
 * Full catalogReference reference: https://dev.wix.com/docs/api-reference/business-solutions/stores/catalog-v3/e-commerce-integration.md
 *
 * A pre-order variant (inventoryStatus.preorderEnabled, out of stock) is added with `preorder: true`;
 * a recurring subscription plan with its `subscriptionOptionId` (omit it for a one-time purchase).
 * The two may coexist.
 *
 * @param {string} catalogItemId    Product GUID (product.id).
 * @param {string} [variantId]      variantsInfo.variants[].id — required for products with variants.
 * @param {number} [quantity]
 * @param {{ modifierChoices?: Record<string,string>, customTextFields?: Record<string,string>,
 *           subscriptionOptionId?: string, preorder?: boolean }} [extras]
 * @returns {Promise<object>} Updated cart.
 */
export async function addToCart(catalogItemId, variantId, quantity = 1, { modifierChoices, customTextFields, subscriptionOptionId, preorder } = {}) {
  const catalogReferenceOptions = {};
  if (variantId) catalogReferenceOptions.variantId = variantId;
  if (modifierChoices && Object.keys(modifierChoices).length) catalogReferenceOptions.options = modifierChoices;
  if (customTextFields && Object.keys(customTextFields).length) catalogReferenceOptions.customTextFields = customTextFields;
  if (subscriptionOptionId) catalogReferenceOptions.subscriptionOptionId = subscriptionOptionId;
  if (preorder) catalogReferenceOptions.preOrderRequested = true;

  const catalogReference = { appId: STORES_APP_ID, catalogItemId };
  if (Object.keys(catalogReferenceOptions).length) catalogReference.options = catalogReferenceOptions;
  const res = await wixApiRequest("/ecom/v2/carts/current/add-line-items", {
    method: "POST",
    body: { catalogItems: [{ catalogReference, quantity }] },
  });
  // V2 nests the reference under `source` — a top-level lineItem.catalogReference no longer exists.
  const line = (res?.cart?.lineItems ?? []).find(
    (l) => l.source?.catalogReference?.catalogItemId === catalogItemId && (!variantId || l.source?.catalogReference?.options?.variantId === variantId),
  );
  // Cart V2 rejects an unbuyable line with an explicit error rather than silently dropping it, but
  // guard both signals defensively:
  // 1. status set to something other than IN_STOCK
  // 2. no matching line at all (confirmed quantity 0 / line absent)
  if (line?.status && line.status !== "IN_STOCK") {
    throw new Error(`Item not available for sale (status: ${line.status}). Is it in stock?`);
  }
  if (!line || line.quantityInfo?.confirmedQuantity === 0) {
    // A missing line usually means a required selection wasn't sent — a mandatory modifier
    // (pass modifierChoices/customTextFields) or the variantId for a product with options —
    // not necessarily out of stock. Verify every required choice is included in this call.
    throw new Error(
      "Item could not be added to the cart. Check that every required selection was sent: " +
        "the variantId for a product with options, and all mandatory modifiers " +
        "(modifierChoices for TEXT_CHOICES, customTextFields for FREE_TEXT). It may also be out of stock.",
    );
  }
  return res?.cart;
}

/** Read the visitor's current cart. Returns null if no cart exists yet. */
export async function getCurrentCart() {
  try {
    const res = await wixApiRequest("/ecom/v2/carts/current", { method: "GET" });
    return res?.cart ?? null;
  } catch {
    return null;
  }
}

/**
 * Estimate the current cart's totals — the ONLY source of the after-discount subtotal and the
 * cart-level discount. Line prices already carry item-level discounts; delivery and tax resolve at
 * checkout unless asked for, so never invent them. Returns null when there is no cart or the
 * estimate fails (a display nicety — the cart itself stays valid).
 * https://dev.wix.com/docs/api-reference/business-solutions/e-commerce/purchase-flow/cart-v2/estimate-current-cart.md
 * @returns {Promise<{ priceSummary: { subtotal: object, discount: object, total: object } }|null>}
 *   priceSummary amounts are ConvertedMoney { amount, convertedAmount } — format like line prices.
 */
export async function estimateCurrentCart() {
  try {
    const res = await wixApiRequest("/ecom/v2/carts/current/estimate", { method: "POST", body: {} });
    return res?.summary ?? null;
  } catch {
    return null;
  }
}

/**
 * Build the hosted checkout URL for a cart.
 * In Cart V2 the cart id IS the checkout id — there is no separate checkout-creation call; the
 * redirect session is created straight from the current cart's id.
 * Throws on empty cart, unavailable lines, or a missing redirect URL.
 * @returns {Promise<string>}
 */
async function createCheckoutUrl(cart) {
  const lines = cart?.lineItems ?? [];
  if (!lines.length) throw new Error("Cannot check out: the cart is empty.");
  const unavailable = lines.filter((l) => l.status && l.status !== "IN_STOCK");
  if (unavailable.length) {
    const names = unavailable.map((l) => l.name?.original ?? l.source?.catalogReference?.catalogItemId).join(", ");
    throw new Error(`Cannot check out: ${unavailable.length} item(s) not available — ${names}.`);
  }
  if (!cart.id) throw new Error("Failed to check out: the current cart has no id.");

  const redirect = await wixApiRequest("/headless/v1/redirect-session", {
    method: "POST",
    body: {
      ecomCheckout: { checkoutId: cart.id },
      // Buyers come back to our own thank-you page, which records the purchase for ad tracking.
      // "Edit" on the checkout's order summary returns to our printer page with the cart drawer open,
      // instead of Wix's own (unbranded) cart page.
      callbacks: {
        postFlowUrl: window.location.href,
        thankYouPageUrl: `${window.location.origin}${import.meta.env.BASE_URL}thank-you`,
        cartPageUrl: `${window.location.origin}${import.meta.env.BASE_URL}ai-voice-sticker-printer?cart=open`,
      },
    },
  });
  const url = redirect?.redirectSession?.fullUrl;
  if (!url) throw new Error("Failed to create the checkout redirect session.");
  return url;
}

/**
 * Start the hosted checkout for the current cart and return its URL.
 * This is the shopper's CURRENT cart. A "Buy now" that skips the cart needs a standalone cart
 * (POST /ecom/v2/carts) handed to the redirect session — it must never append to or replace the
 * current cart. Not shipped here; verify the redirect session accepts a standalone cart id under
 * the visitor token before adding it.
 * Usage: window.location.href = await checkout()
 * @returns {Promise<string>}
 */
export async function checkout() {
  return createCheckoutUrl(await getCurrentCart());
}

// ---------------------------------------------------------------------------
// Checkout pre-warming
// The redirect-session URL is minted before the shopper taps "Secure Checkout", so the tap hands
// over to Wix straight away instead of waiting on the API. The URL carries a ONE-TIME session token
// (never fetch it early — that burns the token) and describes one exact cart, so it is kept only
// briefly and only while the cart it was minted for is unchanged.
// ---------------------------------------------------------------------------
const WARM_TTL_MS = 4 * 60 * 1000;
/** @type {{ url: string, createdAt: number, cartFingerprint: string } | null} */
let warmCache = null;
let warmInFlight = false;

/** The cart a warmed URL belongs to: its line item ids and quantities. */
function cartFingerprint(cart) {
  return (cart?.lineItems ?? [])
    .map((li) => `${li.id}:${li.quantityInfo?.confirmedQuantity ?? 0}`)
    .join("|");
}

/** Drop the warmed URL — the cart changed, so it no longer points at what the shopper will pay for. */
export function clearWarmCheckout() {
  warmCache = null;
}

/**
 * Mint the checkout URL ahead of the click. Best-effort: every failure is swallowed (the click then
 * runs the normal flow). Only one warm request is ever in flight, and an already-valid warm URL for
 * the same cart is reused rather than minted again.
 */
export async function warmCheckout() {
  if (warmInFlight) return;
  warmInFlight = true;
  try {
    const cart = await getCurrentCart();
    const lines = cart?.lineItems ?? [];
    if (!lines.length) return;
    // checkout() refuses a cart with unavailable lines — don't mint a URL the click would reject.
    if (lines.some((l) => l.status && l.status !== "IN_STOCK")) return;
    const fingerprint = cartFingerprint(cart);
    if (warmCache && warmCache.cartFingerprint === fingerprint && Date.now() - warmCache.createdAt < WARM_TTL_MS) return;
    const url = await createCheckoutUrl(cart);
    warmCache = { url, createdAt: Date.now(), cartFingerprint: fingerprint };
    // Warm the connections the checkout page loads from (the URL itself is never fetched: its
    // session token is single-use).
    try {
      const add = (rel, href, extra = {}) => {
        if (document.head.querySelector(`link[rel="${rel}"][href="${href}"]`)) return;
        const l = document.createElement("link");
        l.rel = rel;
        l.href = href;
        Object.assign(l, extra);
        document.head.appendChild(l);
      };
      add("preconnect", new URL(url).origin);
      add("preconnect", "https://static.parastorage.com", { crossOrigin: "anonymous" });
      add("preconnect", "https://siteassets.parastorage.com");
    } catch {
      /* ignore */
    }
  } catch {
    /* warming only — the click falls back to the normal flow */
  } finally {
    warmInFlight = false;
  }
}

/**
 * The warmed checkout URL, if one exists for THIS cart and is younger than 4 minutes. Single-use:
 * the entry is consumed, because the session token it carries works only once.
 * @returns {string|null}
 */
export function takeWarmCheckout(cart) {
  const cached = warmCache;
  warmCache = null;
  if (!cached) return null;
  if (Date.now() - cached.createdAt >= WARM_TTL_MS) return null;
  if (cached.cartFingerprint !== cartFingerprint(cart)) return null;
  return cached.url;
}

/**
 * Update the quantity of a cart line. lineItemId is cart.lineItems[].id, not catalogItemId.
 * Cart V2 rejects an over-stock quantity with an explicit error rather than clamping it.
 * @returns {Promise<object>} Updated cart.
 */
export async function updateCartItemQuantity(lineItemId, quantity) {
  const res = await wixApiRequest("/ecom/v2/carts/current/update-line-items", {
    method: "POST",
    body: { lineItems: [{ lineItemId, quantity: { newQuantity: quantity } }] },
  });
  return res?.cart;
}

/**
 * Remove a line from the current cart by its cart.lineItems[].id.
 * @param {string} lineItemId
 * @returns {Promise<object>} Updated cart.
 */
export async function removeFromCart(lineItemId) {
  const res = await wixApiRequest("/ecom/v2/carts/current/remove-line-items", {
    method: "POST",
    body: { lineItemIds: [lineItemId] },
  });
  return res?.cart;
}
