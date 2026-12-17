import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import Reveal from "@/components/Reveal";
import BuyLink from "@/components/sticker/BuyLink";
import { REEL } from "@/data/videos";
import { Snow } from "@/components/holiday/Festive";
import { isHoliday } from "@/data/holiday";

const POPS = ["#D62839", "#2BB673", "#2D8CFF", "#F0B429", "#FF7AA8"];

/** Plays only while on screen, so a page of videos doesn't eat a phone's data. */
function ReelCard({ video, index }) {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !muted;
    setMuted(!muted);
    if (el.paused) el.play().catch(() => {});
  };

  return (
    <li className="snap-start shrink-0" style={{ "--pop": POPS[index % POPS.length] }}>
      <div
        // Explicit width = height x ratio. (aspect-ratio here made iPhone Safari size the
        // card's slot too wide, leaving a big empty gap after each video.)
        className="sticker-card relative h-[360px] w-[calc(360px*var(--r))] overflow-hidden !rounded-[26px] sm:h-[400px] sm:w-[calc(400px*var(--r))] lg:h-[350px] lg:w-[calc(350px*var(--r))] xl:h-[360px] xl:w-[calc(360px*var(--r))]"
        style={{ "--r": video.ratio }}
      >
        <video
          ref={ref}
          src={`${video.url}#t=0.1`}
          className="h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={video.label}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          className="absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink shadow-md"
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
    </li>
  );
}

export default function VideoReel() {
  if (!REEL.length) return null;
  return (
    <section className={isHoliday() ? "xmas-band" : "bg-cream"}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">See it in action</p>
          <h2 className="mt-3 max-w-[22ch] text-[28px] leading-[1.1] text-evergreen sm:text-[42px]">
            Watch a sentence turn into a <span className="scribble">sticker.</span>
          </h2>
        </Reveal>
        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-pl-5 gap-5 overflow-x-auto overscroll-x-contain pb-4 pl-5 pt-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-pl-8 sm:pl-8 lg:mx-0 lg:justify-center lg:overflow-visible lg:pl-0 [&::-webkit-scrollbar]:hidden">
          {/* a 1px end item: with the gap it leaves the same margin after the last card as before the first */}
          {REEL.map((v, i) => (
            <ReelCard key={v.url} video={v} index={i} />
          ))}
          <li aria-hidden className="w-px shrink-0 lg:hidden" />
        </ul>
        <div className="mt-8 text-center">
          <BuyLink>Get yours now</BuyLink>
        </div>
      </div>
    </section>
  );
}
