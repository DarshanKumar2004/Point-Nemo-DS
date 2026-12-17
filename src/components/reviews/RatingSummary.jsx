import Stars from "@/components/reviews/Stars";

/** The average on the left, the five score rows on the right. Stacks on phones. */
export default function RatingSummary({ average, count, distribution }) {
  return (
    <div className="grid gap-6 rounded-sm border border-line bg-cream p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 sm:p-7">
      <div className="flex flex-col items-start border-b border-line pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-10">
        <p className="font-heading text-[46px] leading-none text-evergreen">{average.toFixed(1)}</p>
        <Stars value={average} size={17} className="mt-2.5" />
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          Based on {count} review{count === 1 ? "" : "s"}
        </p>
      </div>

      <div className="space-y-1.5">
        {distribution.map((row) => (
          <div key={row.stars} className="flex items-center gap-3">
            <span className="w-10 shrink-0 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
              {row.stars} <span aria-hidden>★</span>
            </span>
            <span
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/80"
              role="img"
              aria-label={`${row.stars} star: ${row.count} review${row.count === 1 ? "" : "s"}`}
            >
              <span
                className="block h-full rounded-full bg-gold"
                style={{ width: `${row.percent}%` }}
              />
            </span>
            <span className="w-6 shrink-0 text-right text-[11.5px] tabular-nums text-muted-foreground">
              {row.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
