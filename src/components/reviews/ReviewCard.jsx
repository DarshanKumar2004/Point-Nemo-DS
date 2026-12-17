import Stars from "@/components/reviews/Stars";

/** One published review. Sample (demonstration) records are always labelled as such. */
// Base44 timestamps are UTC but come without a zone marker.
const asUtc = (s) => new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);

// The review's own date (review_date, kept from the original review) when it has one;
// otherwise the day it was posted on this site.
export default function ReviewCard({ review, showSource = false }) {
  const when = review.review_date
    ? new Date(`${review.review_date}T12:00:00`)
    : review.created_date
      ? asUtc(review.created_date)
      : null;
  const date = when && !Number.isNaN(when.getTime())
    ? when.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";
  const sample = review.is_demo === true;
  const tone = !showSource && !sample
    ? "border-line bg-cream"
    : sample
      ? "border-dashed border-line bg-cream"
      : "border-evergreen/40 bg-mint/40";

  return (
    <article className={`rounded-sm border p-5 sm:p-6 ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Stars value={Number(review.rating) || 0} size={14} />
        {sample ? (
          <span className="rounded-sm border border-berry/40 bg-berry/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-berry">
            Sample review · Not a real customer
          </span>
        ) : showSource ? (
          <span className="rounded-sm bg-evergreen px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
            Genuine customer review
          </span>
        ) : null}
      </div>
      {review.title && (
        <h3 className="mt-2.5 font-heading text-[17px] font-semibold leading-snug text-evergreen">
          {review.title}
        </h3>
      )}
      <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-evergreen/85">
        {review.body}
      </p>
      {Array.isArray(review.media) && review.media.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.media.map((m) =>
            m.kind === "video" ? (
              <video
                key={m.url}
                src={m.url}
                controls
                playsInline
                preload="metadata"
                className="h-36 w-36 rounded-md border border-line bg-black object-cover"
              />
            ) : (
              <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer">
                <img
                  src={m.url}
                  alt={`Photo from ${review.reviewer_name}`}
                  loading="lazy"
                  className="h-24 w-24 rounded-md border border-line object-cover"
                />
              </a>
            )
          )}
        </div>
      )}
      <p className="mt-3.5 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
        {review.reviewer_name}
        {date ? ` · ${date}` : ""}
      </p>
    </article>
  );
}
