import { REVIEWS } from "@/data/reviews";

/** Kept for compatibility with components that listened for new reviews. */
export const REVIEW_ADDED_EVENT = "pointnemo:review-added";

const SCORE_ROWS = [5, 4, 3, 2, 1];

/**
 * Reviews for one product, read from the static list in src/data/reviews.js
 * (GitHub Pages has no database). Same return shape as the Base44 version.
 */
export default function usePublishedReviews(productId, { limit = 200 } = {}) {
  const list = REVIEWS.filter((r) => r.product_id === productId && r.is_demo !== true).slice(0, limit);
  const count = list.length;
  const average = count ? list.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count : 0;
  const distribution = SCORE_ROWS.map((stars) => {
    const tally = list.filter((r) => Math.round(Number(r.rating)) === stars).length;
    return { stars, count: tally, percent: count ? (tally / count) * 100 : 0 };
  });
  return {
    reviews: list,
    count,
    sampleCount: 0,
    genuineCount: count,
    average,
    distribution,
    loaded: true,
    reload: () => {},
  };
}
