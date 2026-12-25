import { useEffect, useRef } from "react";
import TrimmerArt from "@/art/TrimmerArt";
import { curve, drawLock, prepare } from "@/art/hair";
import { TRIMMER } from "@/data/trimmer";
import hero from "@/assets/hero.webp";

/** The other colors: the real trimmer, cut out, on a drawn lock of black-cherry hair. */
function DrawnHero({ colour }) {
  const box = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    let last = "";
    const draw = () => {
      const { width: w, height: h } = box.current.getBoundingClientRect();
      const key = `${Math.round(w)}x${Math.round(h)}`;
      if (!w || !h || key === last) return;
      last = key;
      const ctx = prepare(canvas.current, w, h);
      const half = Math.min(w * 0.24, h * 0.27);
      const line = curve([w * 1.12, -h * 0.12], [w * 0.55, h * 0.02], [w * 0.98, h * 0.72], [-w * 0.02, h * 0.93]);
      drawLock(ctx, {
        at: (t, u) => line(t, u * half * (1.12 - 0.5 * t + 0.18 * Math.sin(t * 5))),
        strands: Math.round(half * 4.2),
        steps: 44,
        width: Math.max(1.1, half / 95),
        bands: [0.27, 0.6, 0.86],
        seed: 11,
        end: (u, r) => 0.93 + r() * 0.07 - Math.abs(u) * 0.05,
      });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="hero-art" ref={box}>
      <canvas ref={canvas} aria-hidden="true" />
      <TrimmerArt colour={colour} className="hero-tool" title={`The ${colour} ${TRIMMER.name.toLowerCase()} on a drawn lock of dark red hair`} />
    </div>
  );
}

/** The hero picture. Black has a finished scene; picking another color shows that color. */
export default function HeroArt({ colour }) {
  if (colour !== "black") return <DrawnHero colour={colour} />;
  return (
    <div className="hero-art">
      <img src={hero} alt={`The black ${TRIMMER.name.toLowerCase()} lying across a lock of dark red hair`} width="720" height="900" className="hero-photo" fetchPriority="high" />
    </div>
  );
}
