import { useCallback, useEffect, useRef, useState } from "react";
import { Close } from "@/components/Icons";
import { GALLERY } from "@/data/gallery";

const MOST = 3.5;
const TAP = 2.5;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const LAST = GALLERY.length - 1;

/**
 * A gallery picture across the whole screen. On a phone: pinch or double-tap to zoom, drag to look
 * around, swipe sideways for the next picture and down to close. With a mouse: click to zoom, drag, or
 * use the wheel. With a keyboard: arrows, Enter on the zoom button, and Escape.
 */
export default function Lightbox({ start, draw, onClose }) {
  const dialog = useRef(null);
  const stage = useRef(null);
  const rail = useRef(null);
  const [at, setAt] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  // Where the picture is now. Kept out of React so it follows the fingers without a render.
  const live = useRef({ at: start, z: 1, x: 0, y: 0, dx: 0, dy: 0, points: new Map(), grip: null, tap: null });

  const place = useCallback((glide) => {
    const s = live.current;
    const el = rail.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = glide && !still ? "transform 0.24s ease-out" : "none";
    el.style.transition = ease;
    el.style.transform = `translate3d(calc(${-s.at * 100}% + ${s.dx}px), ${s.dy}px, 0)`;
    dialog.current.style.setProperty("--fade", String(1 - Math.min(0.6, Math.abs(s.dy) / 420)));
    [...el.children].forEach((c, i) => {
      const pic = c.firstElementChild;
      pic.style.transition = ease;
      pic.style.transform = i === s.at ? `translate3d(${s.x}px, ${s.y}px, 0) scale(${s.z})` : "none";
    });
  }, []);

  /** Keep the picture's edges from coming further in than the screen's. */
  const hold = useCallback(() => {
    const s = live.current;
    const pic = rail.current.children[s.at].firstElementChild;
    const box = stage.current;
    const mx = Math.max(0, (pic.offsetWidth * s.z - box.clientWidth) / 2);
    const my = Math.max(0, (pic.offsetHeight * s.z - box.clientHeight) / 2);
    s.x = clamp(s.x, -mx, mx);
    s.y = clamp(s.y, -my, my);
  }, []);

  /** Zoom to `z`, keeping whatever is under the point (px, py from the middle) where it is. */
  const zoom = useCallback((z, px, py, glide) => {
    const s = live.current;
    const to = clamp(z, 1, MOST);
    s.x = px - ((px - s.x) / s.z) * to;
    s.y = py - ((py - s.y) / s.z) * to;
    s.z = to;
    hold();
    setZoomed(to > 1.01);
    place(glide);
  }, [hold, place]);

  const go = useCallback((i) => {
    const s = live.current;
    const to = clamp(i, 0, LAST);
    if (to !== s.at) { s.z = 1; s.x = 0; s.y = 0; setZoomed(false); }
    s.at = to;
    s.dx = 0;
    s.dy = 0;
    setAt(to);
    place(true);
  }, [place]);

  const close = useCallback(() => onClose(live.current.at), [onClose]);

  useEffect(() => {
    const d = dialog.current;
    const box = stage.current;
    d.showModal();
    place(false);
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const middle = (e) => { const b = box.getBoundingClientRect(); return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2]; };
    const wheel = (e) => { e.preventDefault(); zoom(live.current.z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), ...middle(e), false); };
    // Safari zooms the whole page on a pinch unless it is told not to.
    const stop = (e) => e.preventDefault();
    const fit = () => { hold(); place(false); };
    box.addEventListener("wheel", wheel, { passive: false });
    box.addEventListener("touchmove", stop, { passive: false });
    d.addEventListener("gesturestart", stop);
    window.addEventListener("resize", fit);
    return () => {
      box.removeEventListener("wheel", wheel);
      box.removeEventListener("touchmove", stop);
      d.removeEventListener("gesturestart", stop);
      window.removeEventListener("resize", fit);
      document.body.style.overflow = before;
      d.close();
    };
  }, [hold, place, zoom]);

  const spot = (e) => {
    const b = stage.current.getBoundingClientRect();
    return { x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - b.height / 2 };
  };
  /** Begin a grip from the fingers now down: two pinch, one drags or swipes. */
  const grip = () => {
    const s = live.current;
    const [a, b] = [...s.points.values()];
    if (b) s.grip = { kind: "pinch", far: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: s.z };
    else if (a) s.grip = { kind: s.z > 1.01 ? "pan" : "swipe", from: a, x: s.x, y: s.y, way: null, time: performance.now() };
    else s.grip = null;
  };
  const down = (e) => {
    if (e.button) return;
    const s = live.current;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    s.points.set(e.pointerId, spot(e));
    s.moved = s.points.size > 1;
    s.dx = 0;
    s.dy = 0;
    grip();
  };
  const move = (e) => {
    const s = live.current;
    if (!s.points.has(e.pointerId)) return;
    const was = [...s.points.values()];
    s.points.set(e.pointerId, spot(e));
    const now = [...s.points.values()];
    const g = s.grip;
    if (g.kind === "pinch") {
      const [a, b] = now;
      const [c, d] = was;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      s.x += mx - (c.x + d.x) / 2;
      s.y += my - (c.y + d.y) / 2;
      zoom(g.z * (Math.hypot(a.x - b.x, a.y - b.y) / g.far), mx, my, false);
      return;
    }
    const dx = now[0].x - g.from.x;
    const dy = now[0].y - g.from.y;
    if (!s.moved && Math.hypot(dx, dy) < 8) return;
    s.moved = true;
    if (g.kind === "pan") {
      s.x = g.x + dx;
      s.y = g.y + dy;
      hold();
    } else {
      g.way ??= Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      // The first and last pictures give a little, then hold.
      const end = (s.at === 0 && dx > 0) || (s.at === LAST && dx < 0);
      s.dx = g.way === "x" ? dx * (end ? 0.25 : 1) : 0;
      s.dy = g.way === "y" ? Math.max(0, dy) : 0;
    }
    place(false);
  };
  const up = (e) => {
    const s = live.current;
    if (!s.points.has(e.pointerId)) return;
    const p = spot(e);
    s.points.delete(e.pointerId);
    const g = s.grip;
    if (g.kind === "swipe" && s.moved && e.type === "pointerup") {
      const quick = performance.now() - g.time < 260;
      const wide = stage.current.clientWidth;
      if (s.dy > (quick ? 40 : 110)) { close(); return; }
      if (Math.abs(s.dx) > (quick ? 28 : wide * 0.25)) go(s.at - Math.sign(s.dx));
      else go(s.at);
    } else if (!s.moved && e.type === "pointerup") {
      // A mouse zooms on a click. A finger needs two taps, so a stray touch does nothing.
      const again = s.tap && performance.now() - s.tap.time < 320 && Math.hypot(p.x - s.tap.x, p.y - s.tap.y) < 36;
      if (e.pointerType === "mouse" || again) { zoom(s.z > 1.01 ? 1 : TAP, p.x, p.y, true); s.tap = null; }
      else s.tap = { ...p, time: performance.now() };
    } else if (e.type === "pointercancel") go(s.at);
    // Lifting one of two fingers leaves the other one dragging.
    if (s.points.size) grip(); else s.grip = null;
  };
  const key = (e) => {
    if (e.key === "ArrowRight") go(live.current.at + 1);
    if (e.key === "ArrowLeft") go(live.current.at - 1);
  };

  return (
    <dialog className="lb" ref={dialog} aria-label="Pictures of the trimmer, enlarged" onKeyDown={key} onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className={`lb-stage ${zoomed ? "zoomed" : ""}`} ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <ul className="lb-rail" ref={rail}>
          {GALLERY.map((g, i) => (
            <li key={g.id} aria-hidden={i !== at}>
              <div className="lb-pic" style={{ "--ratio": g.ratio ?? 0.84 }}>{Math.abs(i - at) < 2 && draw(g)}</div>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="lb-btn lb-close" aria-label="Close" onClick={close} autoFocus><Close /></button>
      <div className="lb-foot">
        <button type="button" className="lb-btn" aria-label="Previous picture" disabled={at === 0} onClick={() => go(at - 1)}>‹</button>
        <p aria-live="polite">{at + 1} / {GALLERY.length}<span>{GALLERY[at].label}</span></p>
        <button type="button" className="lb-btn" aria-label={zoomed ? "Zoom out" : "Zoom in"} onClick={() => zoom(zoomed ? 1 : TAP, 0, 0, true)}>{zoomed ? "−" : "+"}</button>
        <button type="button" className="lb-btn" aria-label="Next picture" disabled={at === LAST} onClick={() => go(at + 1)}>›</button>
      </div>
    </dialog>
  );
}
