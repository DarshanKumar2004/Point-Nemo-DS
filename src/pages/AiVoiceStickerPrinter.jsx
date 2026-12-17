import { useEffect, useMemo } from "react";
import { Link } from "@/lib/nav";
import ProductGallery from "@/components/product/ProductGallery";
import StickyBuyBar from "@/components/product/StickyBuyBar";
import FaqList from "@/components/product/FaqList";
import StickerReviews from "@/components/sticker/StickerReviews";
import usePublishedReviews from "@/components/reviews/usePublishedReviews";
import usePrinterBuy from "@/components/printer/usePrinterBuy";
import {
  PrinterBuyPanel,
  HowItWorksVisual,
  WhySection,
  InTheBox,
  ChristmasTimeline,
  GuaranteeBand,
  FinalCta,
  CompareSection,
  StylesSection,
  LearningSection,
} from "@/components/printer/Sections";
import { STICKER } from "@/data/stickerPrinter";
import VideoReel from "@/components/printer/VideoReel";
import { Snow } from "@/components/holiday/Festive";
import { isHoliday } from "@/data/holiday";
import { SITE } from "@/data/site";
import { trackViewContent } from "@/lib/pixel";

/** The product page: gallery and buy panel first, then the answers, then the guarantee. */
export default function AiVoiceStickerPrinter() {
  const buy = usePrinterBuy();
  // limit high enough to count every review (the default of 200 capped the number shown)
  const { count, average, reviews } = usePublishedReviews(STICKER.id, { limit: 1000 });

  // One genuine published 5-star review, short enough to read in a line, shown under the stars.
  // Nothing is shown until a qualifying real review loads, and the text is never changed.
  const topReview = useMemo(() => {
    const ok = (reviews || []).filter((r) => {
      const body = String(r.body || "").trim();
      return Number(r.rating) >= 5 && body.length >= 40 && body.length <= 150 && r.reviewer_name;
    });
    return ok[0] || null;
  }, [reviews]);

  useEffect(() => {
    document.title = `${STICKER.name} | Point Nemo`;
    trackViewContent();
  }, []);

  // Photos only (videos live in the Videos section). The mint-panda lifestyle photo leads.
  // Left out of the carousel on purpose (owner's pick, Nov 2026): the blue-printer girl with lion,
  // the boy with rabbit, the girl colouring a lion, and the in-hand shot. The red "voice
  // interaction" infographic is not used anywhere on the site. Picking a colour scrolls to that
  // colour's photo.
  const images = useMemo(() => {
    const LEAD = 4; // index of the mint panda photo in STICKER.images
    const photos = [STICKER.images[LEAD], ...STICKER.images.filter((_, i) => i !== LEAD)];
    const drop = new Set([STICKER.images[0].url, STICKER.images[1].url, STICKER.images[5].url, STICKER.images[6].url]);
    return photos.filter((p) => !drop.has(p.url));
  }, []);

  return (
    <div className="page-enter">
      <div className={isHoliday() ? "xmas-band no-wave" : "bg-[linear-gradient(180deg,#FFF4C7_0%,#FFF9F0_45%)]"}>
        <Snow count={30} />
        <nav
          aria-label="Breadcrumb"
          className="shell hidden items-center gap-2 pt-6 text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:flex"
        >
          <Link to="/" className="transition-colors hover:text-evergreen">Home</Link>
          <span aria-hidden className="text-line">/</span>
          <span aria-current="page" className="text-evergreen">AI Voice Sticker Printer</span>
        </nav>

        <div className="shell grid items-start gap-5 pb-7 pt-4 sm:gap-10 sm:py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div className="min-w-0 lg:sticky lg:top-28">
            <ProductGallery images={images} alt={STICKER.name} focusUrl={buy.colour.image} />
            <ul className="mt-5 hidden grid-cols-3 gap-3 lg:grid">
              {[
                { k: "Vocabulary", v: "They describe it to print it" },
                { k: "20+ languages", v: "Practise any language at home" },
                { k: "Motor skills", v: "Colour every sticker in" },
              ].map((h) => (
                <li key={h.k} className={`lift rounded-2xl p-4 ${{ Vocabulary: "bg-leaf-soft", "20+ languages": "bg-sky", "Motor skills": "bg-blush" }[h.k]}`}>
                  <p className="text-[14px] font-bold text-evergreen">{h.k}</p>
                  <p className="mt-1 text-[12.5px] leading-snug text-ink/70">{h.v}</p>
                </li>
              ))}
            </ul>
          </div>
          <PrinterBuyPanel buy={buy} reviewCount={count} reviewAverage={average} topReview={topReview} />
        </div>
      </div>

      <VideoReel />
      <HowItWorksVisual />
      <LearningSection />
      <StylesSection />
      <CompareSection />
      <WhySection />
      <InTheBox />
      <ChristmasTimeline />
      <StickerReviews />
      <FaqList id="faq" product={{ faqs: STICKER.faqs }} heading="Questions parents ask" />
      <GuaranteeBand />
      <FinalCta />
      {/* Room for the phone buy bar, so it never covers the end of the page */}
      <div className="h-16 lg:hidden" aria-hidden />
      <StickyBuyBar
        label={`${buy.bundle.name}${buy.withRolls ? " + rolls" : ""}`}
        price={buy.total.toFixed(2)}
        compareAt={(Number(SITE.compare.price) * buy.qty + (buy.withRolls ? Number(STICKER.rolls.price) : 0)).toFixed(2)}
        busy={buy.busy}
        added={buy.added}
        onBuy={buy.add}
      />
    </div>
  );
}
