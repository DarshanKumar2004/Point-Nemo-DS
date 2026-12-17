import { isDiscounted } from "@/data/pricing";

/**
 * Sale price, everywhere a price is shown: the old price struck through first,
 * then the price actually charged. Sizes come from the caller's classes so the
 * same component fits a chip, the hero and the phone bar.
 */
export default function Price({ price, compareAt, muted = false, className = "" }) {
  if (!price) return null;
  // The "was" price is only struck through when it is genuinely higher.
  const struck = isDiscounted(price, compareAt) ? compareAt : null;
  return (
    <span className={`inline-flex items-baseline gap-1.5 whitespace-nowrap ${className}`}>
      {struck && (
        <span className={`text-[0.78em] line-through ${muted ? "text-cream/50" : "text-muted-foreground"}`}>
          ${struck}
        </span>
      )}
      <span>${price}</span>
    </span>
  );
}
