// Stand-in for the Wix cart, used only by the preview build (see vite.config.js). It answers in the
// same shape as src/rest/wix-store-cart.js and applies the planned set prices, so the drawer
// shows what Wix would charge once the matching discount rules exist. It never contacts Wix.
import { TRIMMER, pieceByCartId, piecePrice, trimmersPrice } from "@/data/trimmer";

let lines = [];
const usd = (n) => ({ amount: n.toFixed(2), convertedAmount: n.toFixed(2) });
const wait = () => new Promise((r) => setTimeout(r, 220));
const cents = (n) => Math.round(n * 100) / 100;
const mine = (l) => l.product === TRIMMER.wixId;
/** What a piece's line comes to beside `count` trimmers. A set of clips is priced as one. */
const lineOf = (l, count) => { const p = pieceByCartId(l.product); return (l.qty / p.units) * piecePrice(p, count); };

function totals() {
  const each = Number(TRIMMER.price);
  const count = lines.filter(mine).reduce((n, l) => n + l.qty, 0);
  const trimmers = trimmersPrice(count);
  const rest = lines.filter((l) => !mine(l)).reduce((n, l) => n + lineOf(l, count), 0);
  return { count, subtotal: cents(trimmers + rest), trimmers, share: count ? trimmers / (each * count) : 1 };
}

function cart() {
  const { count, subtotal, share, trimmers } = totals();
  // Each trimmer line gets its share, and the last one takes the odd cent, so the lines add up.
  const last = lines.filter(mine).at(-1);
  let rest = trimmers;
  const priced = (l) => {
    if (!mine(l)) return cents(lineOf(l, count));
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
export async function addToCart(items) {
  await wait();
  for (const { product, variant, quantity = 1 } of items) {
    const { name, price } = pieceByCartId(product);
    const id = `${product}-${variant || ""}`;
    const had = lines.find((l) => l.id === id);
    if (had) had.qty += quantity;
    else lines.push({ id, product, variant, qty: quantity, name, price: Number(price) });
  }
  return cart();
}
export async function removeFromCart(id) { await wait(); lines = lines.filter((l) => l.id !== id); return cart(); }
export async function updateCartItemQuantity(id, qty) { await wait(); lines.find((l) => l.id === id).qty = qty; return cart(); }
export async function checkout() { window.dispatchEvent(new Event("preview-checkout")); return null; }
export async function saveDetails() { await wait(); }
export async function warmCheckout() {}
export async function warmVisitorToken() {}
export const takeWarmCheckout = () => null;
export const clearWarmCheckout = () => {};
