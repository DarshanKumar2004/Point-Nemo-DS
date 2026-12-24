// The lock of hair in the cutting demo: thousands of fine strands lying in clumps, and the split
// tips that stick out of it. Our own drawing, no photos.
import { rng } from "@/art/hair";

const TAU = Math.PI * 2;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

// Dark auburn, from the gaps between strands up to the strands that catch the window.
const SHADES = [[24, 5, 9], [38, 9, 14], [54, 14, 20], [72, 21, 27], [92, 31, 36], [114, 44, 47]];
const LIGHT = [232, 168, 156];
// Where light falls along the lock, how wide, and how strong.
const BANDS = [[0.15, 0.06, 0.7], [0.44, 0.085, 1], [0.78, 0.065, 0.8]];

export const mid = (x, h) => h * (0.47 + 0.05 * Math.sin(x * 5 + 0.5));
export const half = (x, h) => h * 0.2 * (1 - 0.1 * x) * (1 - 0.62 * Math.max(0, Math.min(1, (x - 0.62) / 0.42)) ** 1.7);

/** Draw the whole lock once. It never changes, so this happens only when the size does. */
export function paintLock(ctx, w, h) {
  const r = rng(5);

  // The body under the strands, with its shadow on the wall behind.
  ctx.save();
  ctx.shadowColor = "rgba(96, 26, 44, 0.38)";
  ctx.shadowBlur = h * 0.07;
  ctx.shadowOffsetY = h * 0.045;
  ctx.fillStyle = css(SHADES[0]);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const x = -0.04 + (i / 40) * 0.82; ctx.lineTo(x * w, mid(x, h) - half(x, h) * (0.9 - 2.4 * Math.max(0, x - 0.5) ** 1.2)); }
  for (let i = 40; i >= 0; i--) { const x = -0.04 + (i / 40) * 0.82; ctx.lineTo(x * w, mid(x, h) + half(x, h) * (0.9 - 2.4 * Math.max(0, x - 0.5) ** 1.2)); }
  ctx.fill();
  ctx.restore();

  // One gradient along the lock for each shade and each small shift of the light.
  const SHIFTS = 9;
  const paint = SHADES.map((shade, s) => Array.from({ length: SHIFTS }, (_, j) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    const shift = (j / (SHIFTS - 1) - 0.5) * 0.1;
    for (let i = 0; i <= 36; i++) {
      const x = i / 36;
      let l = 0;
      for (const [at, wide, power] of BANDS) l += power * Math.exp(-(((x - at - shift) / wide) ** 2));
      g.addColorStop(x, css(mix(shade, LIGHT, Math.min(0.72, l * (0.06 + s * 0.105)))));
    }
    return g;
  }));

  const clumps = Array.from({ length: 34 }, () => ({
    u: r() * 1.9 - 0.95, amp: 0.03 + r() * 0.07, f: 3 + r() * 5, p: r() * TAU, wide: 0.05 + r() * 0.1, tone: r() * 1.6 - 0.8,
  }));
  const count = Math.round(h * 8.5);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < count; i++) {
    const depth = i / count;
    const c = clumps[Math.floor(r() * clumps.length)];
    const off = (r() + r() + r() - 1.5) * c.wide * 1.6;
    const drift = (r() - 0.5) * 0.22;
    const start = Math.max(-0.97, Math.min(0.97, c.u + off));
    const wave = r() * TAU;
    // Layered ends: most strands run nearly to the tip of the lock and thin out over the last third.
    const end = 0.7 + 0.33 * r() ** 0.7 - Math.abs(start) * 0.05;
    // Lit from above and a little in front: the top third is bright, the underside falls away.
    const lit = 1 - Math.min(1, Math.abs(start + 0.38) / 1.25) ** 1.4;
    const tone = depth * 2.2 + lit * 3.4 + c.tone + (r() - 0.5) * 1.6 - 0.7;
    const shade = Math.max(0, Math.min(SHADES.length - 1, Math.round(tone)));
    ctx.strokeStyle = paint[shade][Math.floor(r() * SHIFTS)];
    ctx.globalAlpha = 0.72 + r() * 0.28;
    const at = (x) => {
      const u = start + drift * (x - 0.4) + c.amp * Math.sin(x * c.f + c.p) + 0.012 * Math.sin(x * 23 + wave);
      return [x * w, mid(x, h) + Math.max(-1.03, Math.min(1.03, u)) * half(x, h)];
    };
    const wide = 0.55 + r() * 0.75;
    // The last stretch narrows to a clean point.
    const runs = [[-0.04, end - 0.12, 26, 1], [end - 0.12, end - 0.04, 5, 0.7], [end - 0.04, end, 3, 0.4]];
    for (const [a, b, n, k] of runs) {
      ctx.lineWidth = wide * k;
      ctx.beginPath();
      for (let j = 0; j <= n; j++) { const [x, y] = at(a + (b - a) * (j / n)); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * The split tips, as shapes that don't depend on the size of the screen. Most lie close to the lock and
 * fork only near the point, as real ones do; a few stand further out.
 */
export function makeTips(n) {
  const r = rng(29);
  return Array.from({ length: n }, (_, i) => {
    const inside = i % 6 === 5;
    const side = i % 2 ? 1 : -1;
    const wild = r() < 0.2;
    const kind = r();
    const forks = kind < 0.7 ? 2 : kind < 0.85 ? 3 : 1;
    const open = 0.16 + r() * 0.3;
    return {
      // More of them toward the ends, where hair is oldest.
      x: 0.09 + ((i + r() * 0.9) / n) ** 0.85 * 0.85,
      side,
      inside,
      u: inside ? r() * 1.2 - 0.65 : side * (0.7 + r() * 0.3),
      len: inside ? 0.12 + r() * 0.1 : wild ? 0.24 + r() * 0.12 : 0.12 + r() * 0.14,
      lift: inside ? 0.06 + r() * 0.16 : wild ? 0.4 + r() * 0.3 : 0.16 + r() * 0.34,
      curl: r() * 2 - 1,
      fork: 0.6 + r() * 0.22,
      wide: 0.7 + r() * 0.5,
      // Each fork leaves at its own angle and bends its own way. A feathered end has short side hairs.
      arms: Array.from({ length: forks }, (_, k) => ({ turn: (forks === 1 ? 0 : (k / (forks - 1) - 0.5) * open * (forks === 3 ? 1.6 : 1.2)) + (r() - 0.5) * 0.1, bend: (r() - 0.5) * 0.9, long: 0.8 + r() * 0.6 })),
      barbs: forks === 1 ? Array.from({ length: 4 }, (_, k) => ({ at: 0.55 + k * 0.12, turn: (k % 2 ? 1 : -1) * (0.3 + r() * 0.35), long: 0.08 + r() * 0.08 })) : [],
      late: r(),
      g: 1,
      wait: 0,
    };
  });
}

/** Work out where every tip lies at this size. */
export function layTips(tips, w, h) {
  for (const t of tips) {
    const L = t.len * h;
    const x0 = t.x * w;
    const y0 = mid(t.x, h) + t.u * half(t.x, h);
    const stem = [];
    for (let i = 0; i <= 12; i++) {
      const s = i / 12;
      const x = x0 + L * s * (1 - 0.12 * s * t.lift);
      const base = mid(x / w, h) + t.u * half(x / w, h);
      stem.push([x, base + t.side * L * (t.lift * s ** 1.8 + 0.07 * t.curl * Math.sin(s * 4.4) * s)]);
    }
    const k = Math.round(t.fork * 12);
    const [fx, fy] = stem[k];
    const dir = Math.atan2(fy - stem[k - 1][1], fx - stem[k - 1][0]);
    const rest = L * (1 - t.fork);
    t.x0 = x0;
    t.y0 = y0;
    t.stem = t.barbs.length ? stem : stem.slice(0, k + 1);
    t.split = t.barbs.length ? 1 : k / 12;
    t.branches = t.barbs.length ? [] : t.arms.map((a) => {
      const line = [[fx, fy]];
      let [x, y] = [fx, fy];
      for (let i = 1; i <= 6; i++) {
        const angle = dir + a.turn + a.bend * (i / 6);
        x += Math.cos(angle) * rest * a.long / 6;
        y += Math.sin(angle) * rest * a.long / 6;
        line.push([x, y]);
      }
      return line;
    });
    t.hairs = t.barbs.map((b) => {
      const i = Math.round(b.at * 12);
      const [x, y] = stem[i];
      const a = Math.atan2(y - stem[i - 1][1], x - stem[i - 1][0]) + b.turn;
      return { at: b.at, line: [[x, y], [x + Math.cos(a) * L * b.long, y + Math.sin(a) * L * b.long]] };
    });
  }
}

// Dry ends lose their color, so a tip pales toward its point.
const ROOT = [66, 18, 24];
const DRY = [158, 84, 74];
const ON_HAIR = [104, 36, 42];
const DRY_ON_HAIR = [206, 146, 132];

/** Stroke the first `part` (0 to 1) of a line in short runs, each thinner and paler than the last. */
function taper(ctx, line, part, from, to, a, b, ox, oy) {
  const last = (line.length - 1) * part;
  if (last <= 0.05) return;
  const RUN = 3;
  for (let i = 0; i < last; i += RUN) {
    const t = i / (line.length - 1);
    ctx.lineWidth = from + (to - from) * t;
    ctx.strokeStyle = css(mix(a, b, t));
    ctx.beginPath();
    ctx.moveTo(line[i][0] - ox, line[i][1] - oy);
    for (let j = i + 1; j <= Math.min(i + RUN, Math.ceil(last)); j++) {
      const over = Math.max(0, j - last);
      const [x, y] = line[j];
      const [px, py] = line[j - 1];
      ctx.lineTo(x + (px - x) * over - ox, y + (py - y) * over - oy);
    }
    ctx.stroke();
  }
}

/** Draw one tip grown to `g` (0 to 1), with its root at (ox, oy) moved to the origin. */
export function paintTip(ctx, t, g, ox = 0, oy = 0) {
  const dry = t.inside ? DRY_ON_HAIR : DRY;
  const root = t.inside ? ON_HAIR : ROOT;
  const half0 = mix(root, dry, 0.6);
  taper(ctx, t.stem, Math.min(1, g / t.split), t.wide, t.wide * 0.75, root, half0, ox, oy);
  if (g > t.split) {
    const part = (g - t.split) / (1 - t.split);
    for (const b of t.branches) taper(ctx, b, part, t.wide * 0.7, 0.35, half0, dry, ox, oy);
  }
  for (const hair of t.hairs) if (g > hair.at) taper(ctx, hair.line, Math.min(1, (g - hair.at) / 0.2), t.wide * 0.5, 0.4, half0, dry, ox, oy);
}
