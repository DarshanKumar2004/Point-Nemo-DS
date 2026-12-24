import { useEffect, useMemo, useRef, useState } from "react";
import TrimmerArt from "@/art/TrimmerArt";
import { drawLock, prepare, rng } from "@/art/hair";

const TIPS = 64;
// A cut tip rests, then grows back. Each one keeps its own time, so the lock fills in unevenly.
const REST = 3200;
const GROW = 5200;
// The trimmer travels from 4% to 96% of the stage.
const EDGE = 0.04;
const SPAN = 1 - EDGE * 2;
const clamp = (n) => Math.min(1, Math.max(0, n));
const mid = (x, h) => h * (0.5 + 0.055 * Math.sin(x * 5.2 + 0.6));
const half = (x, h) => h * (0.2 - 0.035 * x);

/**
 * Slide the trimmer along a lock and see what it does: only the tips that stick out are cut. The
 * whole picture takes the drag from wherever it starts, and the slider under it does the same for a
 * thumb or a keyboard. After a rest the tips grow back, so it can be done again and again.
 */
export default function GlideDemo({ colour }) {
  const box = useRef(null);
  const hair = useRef(null);
  const top = useRef(null);
  const tool = useRef(null);
  const size = useRef({ w: 0, h: 0 });
  const live = useRef({ pos: 0, goal: 0, raf: 0, seen: true, touched: false, drag: null, falling: [], still: false });
  const [goal, setGoal] = useState(0);
  const [left, setLeft] = useState(TIPS);
  const [caught, setCaught] = useState(0);

  const tips = useMemo(() => {
    const r = rng(29);
    return Array.from({ length: TIPS }, (_, i) => ({
      x: 0.13 + ((i + r() * 0.8) / TIPS) * 0.81,
      side: i % 2 ? 1 : -1,
      u: 0.45 + r() * 0.5,
      len: 0.09 + r() * 0.1,
      lean: 0.35 + r() * 0.75,
      fork: 0.35 + r() * 0.3,
      late: r() * 2600,
      cutAt: 0,
    }));
  }, []);

  const api = useRef(null);
  if (!api.current) {
    const s = live.current;

    /** 0 just cut, 1 fully grown. */
    const grown = (t, now) => {
      if (!t.cutAt) return 1;
      const k = clamp((now - t.cutAt - REST - t.late) / GROW);
      if (k >= 1) t.cutAt = 0;
      // Without motion a tip comes back in one step instead of growing on screen.
      return s.still ? Math.floor(k) : k * k * (3 - 2 * k);
    };

    const paint = (now) => {
      const { w, h } = size.current;
      if (!w) return;
      const ctx = top.current.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = "#5A0E28";
      ctx.beginPath();
      for (const t of tips) {
        const g = grown(t, now);
        if (g <= 0.02) continue;
        const x = t.x * w;
        const y = mid(t.x, h) + t.side * t.u * half(t.x, h);
        const L = t.len * h * 1.5 * g;
        // The end splits only once it has grown out most of the way.
        const split = clamp((g - 0.55) / 0.45);
        const ex = x + Math.cos(t.lean) * L;
        const ey = y + t.side * Math.sin(t.lean) * L;
        const f = split > 0 ? 1 - (1 - t.fork) * split : 1;
        const fx = x + (ex - x) * f;
        const fy = y + (ey - y) * f;
        ctx.moveTo(x - L * 0.5, y - t.side * 2);
        ctx.quadraticCurveTo(x, y, fx, fy);
        if (split > 0) {
          ctx.moveTo(fx, fy);
          ctx.lineTo(ex, ey - t.side * L * 0.16 * split);
          ctx.moveTo(fx, fy);
          ctx.lineTo(ex - L * 0.12 * split, ey + t.side * L * 0.2 * split);
        }
      }
      ctx.stroke();
      // Clippings are drawn up into the clear head.
      ctx.strokeStyle = "#A3082E";
      ctx.lineWidth = 2;
      const hx = (EDGE + s.pos * SPAN) * w;
      const hy = h * 0.34;
      for (const p of s.falling) {
        const k = p.age * p.age;
        const px = p.x + (hx - p.x) * k;
        const py = p.y + p.side * Math.sin(p.age * 3.1) * h * 0.08 * (1 - p.age) + (hy - p.y) * k;
        ctx.globalAlpha = 1 - k * 0.8;
        ctx.beginPath();
        ctx.moveTo(px - 5, py - p.side * 2);
        ctx.lineTo(px + 5, py + p.side * 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    /** Cut every grown tip the blades passed between two places, whichever way they went. */
    const cut = (a, b, now) => {
      const { w, h } = size.current;
      const lo = EDGE + Math.min(a, b) * SPAN - 0.012;
      const hi = EDGE + Math.max(a, b) * SPAN + 0.012;
      let n = 0;
      for (const t of tips) {
        if (t.x < lo || t.x > hi || grown(t, now) < 0.35) continue;
        t.cutAt = now;
        n += 1;
        if (!s.still) s.falling.push({ x: t.x * w, y: mid(t.x, h) + t.side * half(t.x, h) * 1.25, side: t.side, age: 0 });
      }
      if (n) setCaught((c) => c + n);
    };

    const step = (now) => {
      s.raf = 0;
      const before = s.pos;
      const gap = s.goal - s.pos;
      s.pos = s.still || Math.abs(gap) < 0.002 ? s.goal : s.pos + gap * (s.drag ? 0.5 : 0.16);
      if (s.pos !== before) {
        cut(before, s.pos, now);
        tool.current.style.left = `${(EDGE + s.pos * SPAN) * 100}%`;
      }
      s.falling.forEach((p) => { p.age += 0.032; });
      s.falling = s.falling.filter((p) => p.age < 1);
      paint(now);
      const open = tips.filter((t) => t.cutAt).length;
      setLeft(TIPS - open);
      if (s.seen && (s.pos !== s.goal || s.falling.length || open)) s.raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!s.raf && s.seen) s.raf = requestAnimationFrame(step); };
    const moveTo = (v) => {
      s.goal = clamp(v);
      setGoal(s.goal);
      wake();
    };
    api.current = { paint, wake, moveTo };
  }

  useEffect(() => {
    const s = live.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.still = reduce.matches;
    const onReduce = () => { s.still = reduce.matches; };
    reduce.addEventListener("change", onReduce);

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
      prepare(top.current, w, h);
      api.current.paint(performance.now());
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box.current);

    // Rest while off screen. The first time it is well in view it makes one short pass by itself, so
    // people see that it moves.
    let shown = false;
    const io = new IntersectionObserver(([e]) => {
      s.seen = e.isIntersecting;
      if (s.seen) api.current.wake();
      if (e.intersectionRatio >= 0.6 && !shown) {
        shown = true;
        if (!s.still && !s.touched) window.setTimeout(() => { if (!s.touched) api.current.moveTo(0.42); }, 350);
      }
    }, { threshold: [0, 0.6] });
    io.observe(box.current);
    return () => {
      reduce.removeEventListener("change", onReduce);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  // The drag is relative: the trimmer moves as far as the finger does, wherever it started. A tap
  // sends the trimmer to that spot. `touch-action: pan-y` leaves up and down swipes to the page.
  const down = (e) => {
    if (e.button) return;
    const s = live.current;
    s.touched = true;
    s.drag = { x: e.clientX, from: s.pos, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const drag = (e) => {
    const { drag: d } = live.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 4) return;
    d.moved = true;
    const { w } = size.current;
    const raw = d.from + dx / (w * SPAN);
    // Past either end the finger keeps its grip, so turning back answers at once.
    if (raw < 0 || raw > 1) { d.from = clamp(raw); d.x = e.clientX; }
    api.current.moveTo(raw);
  };
  const up = (e) => {
    const s = live.current;
    if (s.drag && !s.drag.moved && e.type === "pointerup") {
      const box0 = box.current.getBoundingClientRect();
      api.current.moveTo(((e.clientX - box0.left) / box0.width - EDGE) / SPAN);
    }
    s.drag = null;
  };

  return (
    <div className="glide">
      <div className="glide-stage" ref={box} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}>
        <canvas ref={hair} aria-hidden="true" />
        <canvas ref={top} aria-hidden="true" />
        <div className="glide-tool" ref={tool} style={{ left: `${EDGE * 100}%` }}>
          <TrimmerArt colour={colour} />
        </div>
      </div>
      <input
        className="slider"
        type="range"
        min="0"
        max="100"
        step="0.5"
        value={goal * 100}
        style={{ "--at": `${goal * 100}%` }}
        aria-label="Move the trimmer along the lock of hair"
        aria-valuetext={`${left} of ${TIPS} split tips left`}
        onChange={(e) => { live.current.touched = true; api.current.moveTo(Number(e.target.value) / 100); }}
      />
      <dl className="glide-read">
        <div><dt>Split tips left</dt><dd>{left}</dd></div>
        <div><dt>Tips caught</dt><dd>{caught}</dd></div>
        <div><dt>Length lost</dt><dd>Just the tips</dd></div>
      </dl>
      <p className="fine">
        This is a drawing that shows how it works, not a before and after. Here the ends grow back in seconds so you can go again. Real hair takes much longer.
      </p>
    </div>
  );
}
