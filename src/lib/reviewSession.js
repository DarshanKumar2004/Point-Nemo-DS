/**
 * One review per product per browsing session. Kept in sessionStorage so the
 * form can't be used to stack reviews on the same wall in one visit.
 */
const key = (productId) => `pn-review-${productId}`;

export function hasReviewed(productId) {
  if (!productId) return false;
  try {
    return sessionStorage.getItem(key(productId)) === "1";
  } catch {
    return false;
  }
}

export function markReviewed(productId) {
  if (!productId) return;
  try {
    sessionStorage.setItem(key(productId), "1");
  } catch {
    /* storage unavailable — the form's in-memory state still guards the visit */
  }
}
