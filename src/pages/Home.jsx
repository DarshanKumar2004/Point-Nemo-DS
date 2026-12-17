import { useEffect } from "react";
import FaqList from "@/components/product/FaqList";
import StickerReviews from "@/components/sticker/StickerReviews";
import {
  HomeHero,
  PainSection,
  HowItWorksVisual,
  WhySection,
  AnchorBand,
  ColourStrip,
  InTheBox,
  ChristmasTimeline,
  GuaranteeBand,
  FinalCta,
  CompareSection,
  StylesSection,
  LearningSection,
  HomeStickyCta,
  TrustStrip,
} from "@/components/printer/Sections";
import VideoReel from "@/components/printer/VideoReel";
import { STICKER } from "@/data/stickerPrinter";
import { trackViewContent } from "@/lib/pixel";

/**
 * The landing page for ad traffic, in the order a parent's questions come up:
 * what is it (hero) → do I have this problem (pains) → how does it work → why is it
 * worth it → is the price fair (anchor) → which one (colours) → is it a complete gift →
 * will it arrive in time → what do others say → what if it's not right → buy.
 */
export default function Home() {
  useEffect(() => {
    document.title = "AI Voice Sticker Printer for Kids | Point Nemo";
    trackViewContent();
  }, []);

  return (
    <div>
      <HomeHero />
      <TrustStrip />
      <PainSection />
      <VideoReel />
      <HowItWorksVisual />
      <LearningSection />
      <CompareSection />
      <StylesSection />
      <WhySection />
      <AnchorBand />
      <ColourStrip />
      <InTheBox />
      <ChristmasTimeline />
      <StickerReviews />
      <FaqList id="faq" product={{ faqs: STICKER.faqs }} heading="Questions parents ask" />
      <GuaranteeBand />
      <FinalCta />
      <HomeStickyCta />
      <div className="h-16 lg:hidden" aria-hidden />
    </div>
  );
}
