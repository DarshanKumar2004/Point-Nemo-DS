import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Image } from "@/components/ui/image";

/**
 * Swipeable photo + video carousel: native scroll-snap (thumb swipe on phones, arrows on desktop),
 * dots, and a thumbnail rail on larger screens. Items with `type: "video"` play muted while
 * they're the active slide. The frame is square, the shape of the photos, so nothing is cropped
 * or letterboxed. `focusUrl` scrolls to that item whenever it changes (used when
 * a shopper picks a colour), but not on first load, so the lead item always shows first.
 */
export default function ProductGallery({ images = [], alt = "", focusUrl }) {
  const list = useMemo(() => (images || []).filter((item) => item?.url), [images]);
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);
  const videoRefs = useRef({});
  const firstFocus = useRef(true);

  const goTo = useCallback((i) => {
    const el = trackRef.current;
    if (!el) return;
    const n = Math.max(0, Math.min(i, list.length - 1));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }, [list.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Jump to the chosen colour's photo when it changes.
  useEffect(() => {
    if (firstFocus.current) {
      firstFocus.current = false;
      return;
    }
    const i = list.findIndex((item) => item.url === focusUrl);
    if (i >= 0) goTo(i);
  }, [focusUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Only the active slide's video plays.
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([i, v]) => {
      if (!v) return;
      if (Number(i) === active) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, list.length]);

  if (!list.length) {
    return <div className="aspect-square w-full rounded-[22px] border border-line bg-sand" />;
  }

  const many = list.length > 1;

  // On phones the square frame is narrowed and centred, which makes it shorter without cropping any photo.
  return (
    <div className="mx-auto min-w-0 w-[84%] sm:w-full">
      <div className="group relative overflow-hidden rounded-[22px] border-2 border-ink/90 bg-sand shadow-[5px_5px_0_0_#F0B429]">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-roledescription="carousel"
          aria-label="Product photos and videos"
        >
          {list.map((item, i) => (
            <div
              key={item.url}
              className="relative aspect-square w-full shrink-0 snap-center overflow-hidden"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${list.length}`}
            >
              {item.type === "video" ? (
                <video
                  ref={(el) => (videoRefs.current[i] = el)}
                  src={`${item.url}#t=0.1`}
                  className="h-full w-full bg-[#0c3027] object-cover"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={item.alt || alt}
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.alt || alt}
                  className="h-full w-full object-cover"
                  loading={i ? "lazy" : "eager"}
                  draggable={false}
                />
              )}
            </div>
          ))}
        </div>

        {many && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-evergreen shadow-md transition-opacity disabled:opacity-0 sm:flex"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === list.length - 1}
              aria-label="Next"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-evergreen shadow-md transition-opacity disabled:opacity-0 sm:flex"
            >
              <ChevronRight size={20} />
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
              {list.map((item, i) => (
                <span
                  key={item.url}
                  className={`h-1.5 rounded-full shadow-sm transition-all ${i === active ? "w-5 bg-white" : "w-1.5 bg-white/60"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {many && (
        <div className="mt-4 hidden gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden">
          {list.map((item, i) => (
            <button
              key={item.url}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`View ${item.type === "video" ? "video" : "photo"} ${i + 1} of ${list.length}`}
              aria-current={i === active}
              className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border-2 bg-sand transition ${
                i === active ? "border-berry" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              {item.type === "video" ? (
                <>
                  <video src={`${item.url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <Play size={18} className="fill-white text-white" />
                  </span>
                </>
              ) : (
                <Image src={item.url} alt="" fittingType="fill" className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
