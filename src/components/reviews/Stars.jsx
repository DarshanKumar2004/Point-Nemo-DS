import { Star } from "lucide-react";

/**
 * Stars for a rating out of five, filled to the fraction of the value — gold,
 * and only gold. A 4.6 reads as four and a half stars, not five.
 */
export default function Stars({ value = 0, size = 14, className = "" }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const percent = (rating / 5) * 100;

  const row = (fill) =>
    [1, 2, 3, 4, 5].map((n) => (
      <Star key={n} size={size} strokeWidth={1.5} className={fill ? "fill-star text-star" : "text-line"} />
    ));

  return (
    <span
      className={`relative inline-flex gap-0.5 ${className}`}
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      <span className="flex gap-0.5" aria-hidden>
        {row(false)}
      </span>
      <span
        className="pointer-events-none absolute inset-0 flex gap-0.5"
        aria-hidden
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      >
        {row(true)}
      </span>
    </span>
  );
}
