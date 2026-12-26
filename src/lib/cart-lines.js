// What the cart drawer and the checkout page both need to read a Wix cart line. Prices always come
// from the Wix cart; only the struck-out ones are ours.
import { REGULAR, TRIMMER, pieceByCartId } from "@/data/trimmer";

export const currencyOf = (cart) => cart?.customerInfo?.currencyCode ?? cart?.businessInfo?.currencyCode ?? "USD";
export function cartMoney(m, cart) {
  const value = m?.convertedAmount ?? m?.amount;
  return value == null ? "" : new Intl.NumberFormat("en-US", { style: "currency", currency: currencyOf(cart) }).format(Number(value));
}

export const amount = (m) => Number(m?.convertedAmount ?? m?.amount ?? 0);
/** How many of a piece a line is. Four clips are one. */
export const qtyOf = (l) => (l.quantityInfo?.confirmedQuantity ?? 0) / (pieceByCartId(productOf(l))?.units ?? 1);
export const productOf = (l) => l.source?.catalogReference?.catalogItemId;
export const isTrimmer = (l) => productOf(l) === TRIMMER.wixId;

// What a line costs one at a time at the regular price. Only for carts in dollars, since those are
// the only prices we know ourselves.
export const regular = (l, cart) => {
  const piece = pieceByCartId(productOf(l));
  if (!piece || currencyOf(cart) !== "USD") return amount(l.pricing?.totalPrice);
  return (isTrimmer(l) ? REGULAR : Number(piece.price)) * qtyOf(l);
};
// What a line counts for in "you save": nothing for a piece we only sell inside a set.
export const worth = (l, cart) => (currencyOf(cart) === "USD" && pieceByCartId(productOf(l))?.setOnly ? 0 : Math.max(regular(l, cart), amount(l.pricing?.totalPrice)));
export const saved = (l, cart) => Math.max(0, Math.round((regular(l, cart) - amount(l.pricing?.totalPrice)) * 100) / 100);
