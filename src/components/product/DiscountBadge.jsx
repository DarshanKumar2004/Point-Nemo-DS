import { discountBadge } from "@/data/pricing";

/**
 * The "20% off" pill. The figure is worked out from the two prices as the badge
 * renders, so it can never disagree with the numbers beside it; with no
 * compare-at price (or one that isn't higher) nothing is drawn at all.
 */
export default function DiscountBadge({ price, compareAt, className = "" }) {
  const label = discountBadge(price, compareAt);
  if (!label) return null;
  return <span className={className}>{label}</span>;
}
