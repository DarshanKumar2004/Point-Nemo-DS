// Draws hair on a canvas, strand by strand. Our own artwork: no photos, no stock.

/** Small seeded random, so the same lock is drawn on every visit. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Black cherry, from the shadow between strands to the light on top of them.
const SHADES = [[30, 3, 14], [46, 7, 21], [66, 10, 30], [88, 14, 40], [112, 20, 50]];
const LIGHT = [246, 178, 190];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

/**
 * Fill a lock. `at(t, u)` gives the point at t (0 root to 1 end) for a strand at u (-1 to 1 across).
 * `bands` are where light catches the lock, as positions along t.
 */
export function drawLock(ctx, { at, strands = 260, steps = 30, seed = 7, bands = [0.3, 0.72], width = 1.4, end = () => 1 }) {
  const rand = rng(seed);
  const list = Array.from({ length: strands }, (_, i) => {
    const u = (rand() * 2 - 1) * (0.55 + 0.45 * rand());
    const depth = i / strands;
    return {
      u,
      shade: Math.min(SHADES.length - 1, Math.floor(depth * SHADES.length * (0.65 + rand() * 0.5))),
      wob: rand() * 6.28,
      amp: (rand() - 0.5) * 0.05,
      shine: (0.35 + rand() * 0.65) * (0.25 + depth * 0.75),
      w: width * (0.7 + rand() * 0.7),
      end: end(u, rand),
    };
  });
  ctx.lineCap = "round";
  for (const s of list) {
    ctx.lineWidth = s.w;
    let prev = null;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * s.end;
      const p = at(t, s.u + s.amp * Math.sin(t * 7 + s.wob));
      if (prev) {
        // The bright band bends across the lock, the way light sits on a rounded surface.
        let light = 0;
        for (const b of bands) light += Math.exp(-(((t - b + s.u * s.u * 0.07 + s.amp * 0.4) / 0.075) ** 2));
        const edge = 1 - Math.abs(s.u) ** 3 * 0.8;
        ctx.strokeStyle = css(mix(SHADES[s.shade], LIGHT, Math.min(0.78, light * s.shine * edge * 0.8)));
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
      }
      prev = p;
    }
  }
}

/** Size a canvas for the screen's pixels and return its context in CSS units. */
export function prepare(canvas, w, h, most = 2) {
  const dpr = Math.min(most, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/** Point and normal on a cubic curve. */
export function curve(p0, p1, p2, p3) {
  return (t, off) => {
    const m = 1 - t;
    const x = m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0];
    const y = m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1];
    const dx = 3 * m * m * (p1[0] - p0[0]) + 6 * m * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    const dy = 3 * m * m * (p1[1] - p0[1]) + 6 * m * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    const l = Math.hypot(dx, dy) || 1;
    return [x - (dy / l) * off, y + (dx / l) * off];
  };
}
