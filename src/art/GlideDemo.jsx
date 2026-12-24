import { useEffect, useMemo, useRef, useState } from "react";
import TrimmerArt from "@/art/TrimmerArt";
import { drawLock, prepare, rng } from "@/art/hair";

const TIPS = 64;

/** Drag the trimmer along a lock and see what it does: only the tips that stick out are cut. */
export default function GlideDemo({ colour }) {
  const box = useRef(null);
  const hair = useRef(null);
  const top = useRef(null);
  const size = useRef({ w: 0, h: 0 });
  const touched = useRef(false);
  const falling = useRef([]);
  const best = useRef(0);
  const [pos, setPos] = useState(0);
  // How far the trimmer has been: a cut tip stays cut when it is dragged back.
  const [reach, setReach] = useState(0);

  const tips = useMemo(() => {
    const r = rng(29);
    return Array.from({ length: TIPS }, (_, i) => ({
      x: 0.13 + ((i + r() * 0.8) / TIPS) * 0.83,
      side: i % 2 ? 1 : -1,
      u: 0.45 + r() * 0.5,
      len: 0.09 + r() * 0.1,
      lean: 0.35 + r() * 0.75,
      fork: 0.35 + r() * 0.3,
    }));
  }, []);

  const mid = (x, h) => h * (0.5 + 0.055 * Math.sin(x * 5.2 + 0.6));
  const half = (x, h) => h * (0.2 - 0.035 * x);

  const paintTips = (done) => {
    const { w, h } = size.current;
    if (!w) return;
    const ctx = prepare(top.current, w, h);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.7;
    for (const t of tips) {
      if (t.x <= done) continue;
      const x = t.x * w;
      const y = mid(t.x, h) + t.side * t.u * half(t.x, h);
      const L = t.len * h * 1.5;
      const ex = x + Math.cos(t.lean) * L;
      const ey = y + t.side * Math.sin(t.lean) * L;
      const fx = x + (ex - x) * t.fork;
      const fy = y + (ey - y) * t.fork;
      ctx.strokeStyle = "#5A0E28";
      ctx.beginPath();
      ctx.moveTo(x - L * 0.5, y - t.side * 2);
      ctx.quadraticCurveTo(x, y, fx, fy);
      ctx.moveTo(fx, fy);
      ctx.lineTo(ex, ey - t.side * L * 0.16);
      ctx.moveTo(fx, fy);
      ctx.lineTo(ex - L * 0.12, ey + t.side * L * 0.2);
      ctx.stroke();
    }
    ctx.strokeStyle = "#8E2742";
    for (const p of falling.current) {
      ctx.globalAlpha = Math.max(0, 1 - p.age);
      ctx.beginPath();
      ctx.moveTo(p.x - 5, p.y);
      ctx.lineTo(p.x + 5, p.y - 4 * p.side);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  useEffect(() => {
    const draw = () => {
      const { width: w, height: h } = box.current.getBoundingClientRect();
      if (!w || (w === size.current.w && h === size.current.h)) return;
      size.current = { w, h };
      const ctx = prepare(hair.current, w, h);
      drawLock(ctx, {
        at: (t, u) => {
          const x = -0.03 + t * 1.0;
          return [x * w, mid(x, h) + u * half(x, h) * (1 + 0.1 * Math.sin(x * 9))];
        },
        strands: Math.round(h * 1.25),
        steps: 40,
        bands: [0.2, 0.5, 0.8],
        seed: 5,
        width: 1.5,
        end: (u, r) => 0.955 + r() * 0.045 - Math.abs(u) * 0.02,
      });
      paintTips(best.current);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box.current);
    return () => ro.disconnect();
    // eslint-disable-next-line
  }, []);

  const move = (v) => {
    const { w, h } = size.current;
    if (v > best.current) {
      for (const t of tips) {
        if (t.x > best.current && t.x <= v) {
          falling.current.push({ x: t.x * w, y: mid(t.x, h) + t.side * half(t.x, h) * 1.35, side: t.side, age: 0 });
        }
      }
      best.current = v;
      setReach(v);
    }
    setPos(v);
  };

  // Cut tips fade out just after the blades pass.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      falling.current.forEach((p) => {
        p.age += 0.05;
        p.y += p.side * 0.8;
      });
      falling.current = falling.current.filter((p) => p.age < 1);
      paintTips(best.current);
      if (falling.current.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line
  }, [pos]);

  // One short self-run the first time it is on screen, so people see that it moves.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const run = (now) => {
        if (touched.current) return;
        const k = Math.min(1, (now - t0 - 350) / 1500);
        if (k > 0) move(0.42 * (1 - (1 - k) ** 3));
        if (k < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.6 });
    io.observe(box.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line
  }, []);

  const cut = tips.filter((t) => t.x <= reach).length;
  const reset = () => {
    touched.current = true;
    best.current = 0;
    falling.current = [];
    setReach(0);
    setPos(0);
  };

  return (
    <div className="glide">
      <div className="glide-stage" ref={box}>
        <canvas ref={hair} aria-hidden="true" />
        <canvas ref={top} aria-hidden="true" />
        <div className="glide-tool" style={{ left: `${4 + pos * 92}%` }}>
          <TrimmerArt colour={colour} />
        </div>
        <input
          id="glide"
          type="range"
          min="0"
          max="100"
          step="0.5"
          value={pos * 100}
          aria-label="Move the trimmer along the lock of hair"
          aria-valuetext={`${cut} of ${TIPS} split tips trimmed`}
          onPointerDown={() => { touched.current = true; }}
          onKeyDown={() => { touched.current = true; }}
          onChange={(e) => { touched.current = true; move(Number(e.target.value) / 100); }}
        />
      </div>
      <dl className="glide-read">
        <div><dt>Split tips left</dt><dd>{TIPS - cut}</dd></div>
        <div><dt>In the chamber</dt><dd>{cut}</dd></div>
        <div><dt>Length lost</dt><dd>Just the tips</dd></div>
      </dl>
      <p className="fine">
        The hair is a drawing that shows how it works, not a before and after.{" "}
        <button type="button" className="link" onClick={reset}>Start over</button>
      </p>
    </div>
  );
}
