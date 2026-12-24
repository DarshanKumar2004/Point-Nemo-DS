import { useEffect, useRef } from "react";
import { FILM } from "@/data/gallery";

/** Plays by itself, silently, while at least half of it is on screen. If the shopper pauses it, it stays paused. */
export default function Film() {
  const video = useRef(null);
  useEffect(() => {
    const v = video.current;
    let wanted = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === seen) return;
      seen = e.isIntersecting;
      if (seen) { if (wanted) v.play().catch(() => {}); return; }
      wanted = !v.paused;
      v.pause();
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video className="film" ref={video} src={FILM.src} poster={FILM.poster} width={FILM.width} height={FILM.height} muted loop playsInline controls preload="none" aria-label={FILM.alt} />;
}
