// Stand-in for the Wix cart, used only by the preview build (see vite.config.js). It answers in the
// same shape as src/rest/wix-store-cart.js and applies the planned set prices, so the drawer
// shows what Wix would charge once the matching discount rules exist. It never contacts Wix.
import { ADD_ONS, OFFERS, TRIMMER, trimmersPrice } from "@/data/trimmer";

let lines = [];
const usd = (n) => ({ amount: n.toFixed(2), convertedAmount: n.toFixed(2) });
const OTHERS = [...ADD_ONS, OFFERS.ritual.extras];
const wait = () => new Promise((r) => setTimeout(r, 220));
const cents = (n) => Math.round(n * 100) / 100;

function totals() {
  const each = Number(TRIMMER.price);
  const count = lines.filter((l) => l.id.startsWith("t")).reduce((n, l) => n + l.qty, 0);
  const before = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const trimmers = trimmersPrice(count);
  const discount = cents(each * count - trimmers);
  return { subtotal: cents(before - discount), discount, trimmers, share: count ? trimmers / (each * count) : 1 };
}

function cart() {
  const { subtotal, share, trimmers } = totals();
  // Each trimmer line gets its share, and the last one takes the odd cent, so the lines add up.
  const last = lines.filter((l) => l.id.startsWith("t")).at(-1);
  let rest = trimmers;
  const priced = (l) => {
    if (!l.id.startsWith("t")) return cents(l.qty * l.price);
    const part = l === last ? cents(rest) : cents(l.qty * l.price * share);
    rest -= part;
    return part;
  };
  return {
    id: "preview",
    customerInfo: { currencyCode: "USD" },
    subtotal: usd(subtotal),
    lineItems: lines.map((l) => ({
      id: l.id,
      status: "IN_STOCK",
      name: { original: l.name },
      quantityInfo: { confirmedQuantity: l.qty },
      source: { catalogReference: { catalogItemId: l.product, options: { variantId: l.variant } } },
      attributes: {},
      pricing: { totalPrice: usd(priced(l)) },
    })),
  };
}

export async function getCurrentCart() { return lines.length ? cart() : null; }
export async function estimateCurrentCart() {
  // Bundle prices come off the lines themselves, as Wix does it, so no cart-wide discount is left.
  const t = totals();
  return { priceSummary: { subtotal: usd(t.subtotal), discount: usd(0) } };
}
export async function addToCart(product, variant, qty = 1) {
  await wait();
  const other = OTHERS.find((a) => a.id === product);
  const id = `${other ? "x" : "t"}-${product}-${variant || ""}`;
  const had = lines.find((l) => l.id === id);
  if (had) had.qty += qty;
  else lines.push({ id, product, variant, qty, name: other?.name ?? TRIMMER.name, price: Number(other?.price ?? TRIMMER.price) });
  return cart();
}
export async function removeFromCart(id) { await wait(); lines = lines.filter((l) => l.id !== id); return cart(); }
export async function updateCartItemQuantity(id, qty) { await wait(); lines.find((l) => l.id === id).qty = qty; return cart(); }
export async function checkout() { window.dispatchEvent(new Event("preview-checkout")); return null; }
export async function warmCheckout() {}
export async function warmVisitorToken() {}
export const takeWarmCheckout = () => null;
export const clearWarmCheckout = () => {};
