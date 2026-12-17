import { useEffect, useMemo, useState } from "react";
import ReviewCard from "@/components/reviews/ReviewCard";

const PAGE = 6;
const SORTS = [
  { id: "recent", label: "Most recent" },
  { id: "highest", label: "Highest rated" },
  { id: "lowest", label: "Lowest rated" },
];
const STAR_FILTERS = [5, 4, 3, 2, 1];
const scored = (review) => Number(review.rating) || 0;
const detail = (review) =>
  (Array.isArray(review.media) ? review.media.length : 0) * 1000 + String(review.body || "").length;
const time = (review) =>
  new Date(review.review_date ? `${review.review_date}T12:00:00` : review.created_date || 0).getTime();

/** Page numbers with ellipses: 1 … 4 5 6 … 20 */
function pageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

/**
 * The published reviews, newest first by default. With `paged` it shows numbered
 * pages; without it, a "show more" button (the original behaviour). `withFilter`
 * adds star-rating filter chips. `showSource` labels genuine vs sample reviews.
 */
export default function ReviewList({
  reviews,
  withFilter = false,
  paged = false,
  showSource = false,
  pageSize = PAGE,
}) {
  const [sort, setSort] = useState("highest");
  const [stars, setStars] = useState(0);
  const [visible, setVisible] = useState(pageSize);
  const [page, setPage] = useState(1);

  const starCounts = useMemo(() => {
    const counts = {};
    STAR_FILTERS.forEach((s) => {
      counts[s] = reviews.filter((r) => Math.round(scored(r)) === s).length;
    });
    return counts;
  }, [reviews]);

  const sorted = useMemo(() => {
    const list = stars ? reviews.filter((r) => Math.round(scored(r)) === stars) : [...reviews];
    // Ties go to the most detailed reviews (photos first, then longer text), not the newest,
    // so the first page is the most useful one rather than a run of same-day reviews.
    if (sort === "highest") list.sort((a, b) => scored(b) - scored(a) || detail(b) - detail(a) || time(b) - time(a));
    else if (sort === "lowest") list.sort((a, b) => scored(a) - scored(b) || time(b) - time(a));
    else list.sort((a, b) => time(b) - time(a));
    return list;
  }, [reviews, sort, stars]);

  useEffect(() => {
    setVisible(pageSize);
    setPage(1);
  }, [sort, stars, pageSize]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, totalPages);
  const shown = paged
    ? sorted.slice((current - 1) * pageSize, current * pageSize)
    : sorted.slice(0, visible);
  const rest = sorted.length - shown.length;

  const goTo = (p) => {
    setPage(p);
    document.getElementById("review-list-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mt-7 scroll-mt-32" id="review-list-top">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground" aria-live="polite">
          {paged && sorted.length
            ? `Showing ${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, sorted.length)} of ${sorted.length}`
            : `${sorted.length} review${sorted.length === 1 ? "" : "s"}`}
          {stars ? ` · ${stars}-star` : ""}
        </p>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort reviews"
            className="h-11 rounded-sm border border-line bg-cream px-2 text-[13px] normal-case tracking-normal text-evergreen outline-none transition-colors focus:border-evergreen/40"
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {withFilter && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by star rating">
          {[0, ...STAR_FILTERS].map((s) => {
            const active = stars === s;
            const n = s ? starCounts[s] : reviews.length;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStars(s)}
                aria-pressed={active}
                disabled={s !== 0 && n === 0}
                className={`min-h-11 rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors disabled:opacity-40 ${
                  active
                    ? "border-evergreen bg-evergreen text-white"
                    : "border-line bg-cream text-evergreen hover:border-evergreen/50"
                }`}
              >
                {s ? `${s} ★` : "All"} <span className="opacity-70">({n})</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {shown.map((review) => (
          <ReviewCard key={review.id} review={review} showSource={showSource} />
        ))}
      </div>

      {sorted.length === 0 && (
        <p className="mt-6 text-[13.5px] text-muted-foreground">No reviews match this filter.</p>
      )}

      {paged && totalPages > 1 && (
        <nav className="mt-7 flex flex-wrap items-center justify-center gap-1.5" aria-label="Review pages">
          <button
            type="button"
            onClick={() => goTo(current - 1)}
            disabled={current === 1}
            className="h-11 rounded-sm border border-line px-3.5 text-[13px] text-evergreen disabled:opacity-40"
          >
            ‹ Prev
          </button>
          {pageList(current, totalPages).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className="px-1.5 text-muted-foreground">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => goTo(p)}
                aria-current={p === current ? "page" : undefined}
                className={`h-11 min-w-11 rounded-sm border px-2.5 text-[13px] tabular-nums ${
                  p === current
                    ? "border-evergreen bg-evergreen text-white"
                    : "border-line text-evergreen hover:border-evergreen/50"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            disabled={current === totalPages}
            className="h-11 rounded-sm border border-line px-3.5 text-[13px] text-evergreen disabled:opacity-40"
          >
            Next ›
          </button>
        </nav>
      )}

      {!paged && rest > 0 && (
        <button
          type="button"
          onClick={() => setVisible((n) => n + pageSize)}
          className="btn-outline mt-5"
        >
          Show more reviews
          <span className="text-[11px] normal-case tracking-normal text-muted-foreground">
            ({rest} more)
          </span>
        </button>
      )}
    </div>
  );
}
