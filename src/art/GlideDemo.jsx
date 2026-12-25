import { useEffect, useMemo, useRef, useState } from "react";
import TrimmerArt from "@/art/TrimmerArt";
import { prepare } from "@/art/hair";
import { layTips, makeTips, paintLock, paintTip } from "@/art/lock";

const TIPS = 180;
// Once the trimmer has moved back past a cut tip, it rests a moment and then grows. Each one keeps its
// own time, so the lock fills in unevenly.
const REST = 500;
const LATE = 1800;
const GROW = 3800;
// The trimmer travels from 4% to 96% of the stage.
const EDGE = 0.04;
const SPAN = 1 - EDGE * 2;
const clamp = (n) => Math.min(1, Math.max(0, n));

/**
 * Slide the trimmer along a lock and see what it does: only the split tips that stick out are cut.
 * Everything to the left of the trimmer has been trimmed and stays clean. Tips grow back only to its
 * right, so sliding back and then forward again gives a fresh pass every time. The whole picture takes
 * the drag from wherever it starts, and the slider under it does the same for a thumb or a keyboard.
 */
export default function GlideDemo({ colour }) {
  const box = useRef(null);
  const hair = useRef(null);
  const top = useRef(null);
  const tool = useRef(null);
  const size = useRef({ w: 0, h: 0, reach: 0 });
  const live = useRef({ pos: 0, goal: 0, raf: 0, last: 0, seen: true, touched: false, drag: null, falling: [], still: false });
  const [goal, setGoal] = useState(0);
  const [left, setLeft] = useState(TIPS);
  const [caught, setCaught] = useState(0);
  const tips = useMemo(() => makeTips(TIPS), []);

  const api = useRef(null);
  if (!api.current) {
    const s = live.current;

    const paint = () => {
      const { w, h } = size.current;
      if (!w) return;
      const ctx = top.current.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Eased, so a tip starts and stops growing softly.
      for (const t of tips) if (t.g > 0.02) paintTip(ctx, t, t.g * t.g * (3 - 2 * t.g));
      // What was cut keeps its shape while the clear head draws it in.
      const hx = (EDGE + s.pos * SPAN) * w;
      const hy = h * 0.36;
      for (const p of s.falling) {
        const k = p.age * p.age;
        ctx.save();
        ctx.globalAlpha = 1 - k * 0.85;
        ctx.translate(p.tip.x0 + (hx - p.tip.x0) * k, p.tip.y0 + p.tip.side * Math.sin(p.age * 3.1) * h * 0.07 * (1 - p.age) + (hy - p.tip.y0) * k);
        ctx.rotate(p.tip.side * p.age * 1.7);
        ctx.scale(1 - k * 0.6, 1 - k * 0.6);
        paintTip(ctx, p.tip, p.g, p.tip.x0, p.tip.y0);
        ctx.restore();
      }
    };

    /** Trim everything up to the blades, then let what lies clear of the trimmer's right side grow. */
    const tend = (dt) => {
      const blades = EDGE + s.pos * SPAN;
      let n = 0;
      let growing = false;
      for (const t of tips) {
        if (t.x <= blades + 0.004) {
          if (t.g > 0.35) {
            n += 1;
            if (!s.still) s.falling.push({ tip: t, g: t.g, age: 0 });
          }
          t.g = 0;
          t.wait = 0;
        } else if (t.g < 1 && t.x > blades + size.current.reach) {
          growing = true;
          t.wait += dt;
          if (t.wait < REST + t.late * LATE) continue;
          // Without motion a tip comes back in one step instead of growing on screen.
          t.g = s.still ? 1 : Math.min(1, t.g + dt / GROW);
        }
      }
      if (n) setCaught((c) => c + n);
      return growing;
    };

    const step = (now) => {
      s.raf = 0;
      const dt = Math.min(50, now - (s.last || now));
      s.last = now;
      const gap = s.goal - s.pos;
      s.pos = s.still || Math.abs(gap) < 0.002 ? s.goal : s.pos + gap * (s.drag ? 0.5 : 0.16);
      tool.current.style.left = `${(EDGE + s.pos * SPAN) * 100}%`;
      const growing = tend(dt);
      s.falling.forEach((p) => { p.age += dt / 330; });
      s.falling = s.falling.filter((p) => p.age < 1);
      paint();
      setLeft(tips.filter((t) => t.g > 0.35).length);
      if (s.seen && (s.pos !== s.goal || s.falling.length || growing)) s.raf = requestAnimationFrame(step);
      else s.last = 0;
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
      size.current = { w, h, reach: (tool.current.offsetWidth / 2 / w) * 0.92 };
      paintLock(prepare(hair.current, w, h, 3), w, h);
      prepare(top.current, w, h, 3);
      layTips(tips, w, h);
      api.current.paint();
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
  }, [tips]);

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
        This is a drawing that shows how it works, not a before and after. Here the ends grow back in seconds when you slide back, so you can go again. Real hair takes much longer.
      </p>
    </div>
  );
}
