import { useEffect, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import Reveal from "@/components/Reveal";
import RatingSummary from "@/components/reviews/RatingSummary";
import ReviewList from "@/components/reviews/ReviewList";
import usePublishedReviews, {
  REVIEW_ADDED_EVENT,
} from "@/components/reviews/usePublishedReviews";
import { hasReviewed } from "@/lib/reviewSession";
import { STICKER } from "@/data/stickerPrinter";

export const DEMO_NOTICE =
  "EDUCATIONAL DEMONSTRATION – SAMPLE REVIEWS – NOT ACTUAL CUSTOMER TESTIMONIALS";

/**
 * The printer's review section. It currently runs as a public educational
 * demonstration: fictional sample records (is_demo) are shown alongside genuine
 * reviews, every sample is labelled on its card, and the whole section carries the
 * demonstration notice for every visitor, logged in or not. Delete the is_demo
 * records to return to genuine reviews only.
 */
export default function StickerReviews() {
  const { reviews, count, sampleCount, genuineCount, average, distribution } =
    usePublishedReviews(STICKER.id, { limit: 1000, includeSamples: true });
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState(false);
  // No review backend on static hosting: the write-a-review form is off.
  const canWrite = false;
  const isDemo = sampleCount > 0;

  // The review-request email (sent 20 days after an order) links to ?review=1#reviews: open the form.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("review") !== "1") return;
      if (!hasReviewed(STICKER.id)) setWriting(true);
      url.searchParams.delete("review");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      // Land on the form itself (it sits below the review list), clear of the sticky header.
      window.setTimeout(() => {
        const target = document.querySelector("#reviews form") || document.getElementById("reviews");
        if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: "instant" });
      }, 900);
    } catch {
      /* ignore */
    }
  }, []);

  const onSubmitted = () => {
    setWriting(false);
    setSent(true);
    window.dispatchEvent(new Event(REVIEW_ADDED_EVENT));
  };

  // Nothing to show until real reviews are added to src/data/reviews.js.
  if (count === 0) return null;

  return (
    <section id="reviews" className="scroll-mt-28 bg-cream">
      <div className="shell py-16 sm:py-24">
        {isDemo && (
          <div
            role="note"
            className="mb-8 flex items-start gap-3 rounded-lg border-2 border-berry bg-berry/5 p-4 sm:p-5"
          >
            <Info size={20} strokeWidth={2.2} className="mt-0.5 shrink-0 text-berry" />
            <div>
              <p className="text-[13px] font-extrabold uppercase leading-snug tracking-[0.06em] text-berry sm:text-[14.5px]">
                {DEMO_NOTICE}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/75">
                {sampleCount} of the {count} reviews below are fictional examples written to
                demonstrate how a review system works. They are not from customers, not verified
                purchases and not taken from any marketplace. Each one is marked “Sample review”.
                {genuineCount > 0 &&
                  ` ${genuineCount === 1 ? "The one review" : `The ${genuineCount} reviews`} marked “Genuine customer review” ${genuineCount === 1 ? "was" : "were"} written by a real customer.`}
              </p>
            </div>
          </div>
        )}

        <Reveal>
          <p className="eyebrow">{isDemo ? "Reviews · Educational demonstration" : "Reviews"}</p>
          <h2 className="mt-3 text-[27px] leading-tight text-evergreen sm:text-[40px]">
            {count ? (isDemo ? "Sample reviews (demonstration)" : "What owners say") : "Be the first to review it"}
          </h2>
        </Reveal>

        {count === 0 && (
          <Reveal delay={60}>
            <div className="mt-7 max-w-[62ch] rounded-lg border border-line bg-sand/70 p-6 sm:p-8">
              <p className="font-heading text-[21px] leading-snug text-evergreen">
                No reviews yet — this is a new product.
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                Bought one? Tell other parents what you think.
              </p>
              {canWrite && !writing && (
                <button type="button" onClick={() => setWriting(true)} className="btn-outline mt-5">
                  Write the first review
                </button>
              )}
            </div>
          </Reveal>
        )}

        {count > 0 && (
          <>
            <div className="mt-7">
              <RatingSummary average={average} count={count} distribution={distribution} />
              {isDemo && (
                <p className="mt-2 text-[11.5px] text-muted-foreground">
                  Average and count include {sampleCount} sample (demonstration) review
                  {sampleCount === 1 ? "" : "s"} and {genuineCount} genuine review
                  {genuineCount === 1 ? "" : "s"}.
                </p>
              )}
            </div>
            <ReviewList reviews={reviews} withFilter paged showSource={isDemo} pageSize={8} />
          </>
        )}

        {count > 0 && canWrite && !writing && (
          <button type="button" onClick={() => setWriting(true)} className="btn-outline mt-8">
            Write a review
          </button>
        )}

        {sent && (
          <div className="mt-5 flex max-w-xl items-start gap-2.5 rounded-sm border border-success/25 bg-success/[0.06] p-4">
            <CheckCircle2 size={17} strokeWidth={1.7} className="mt-0.5 text-success" />
            <p className="text-[13.5px] leading-relaxed text-evergreen">
              Thanks — your review is posted. It may take a moment to show up below.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
