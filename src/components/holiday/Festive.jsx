import { isHoliday } from "@/data/holiday";

/* Deterministic pseudo-random so server and client agree and nothing jumps between renders. */
const rand = (i, salt = 1) => {
  const x = Math.sin(i * 9301 + salt * 49297) * 233280;
  return x - Math.floor(x);
};

/** Soft snowfall over a dark band. Decorative only; off outside the holiday window. */
export function Snow({ count = 34, className = "" }) {
  if (!isHoliday()) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const size = 3 + rand(i, 2) * 6;
        return (
          <span
            key={i}
            className="snowflake"
            style={{
              left: `${rand(i, 1) * 100}%`,
              width: size,
              height: size,
              opacity: 0.35 + rand(i, 3) * 0.55,
              animationDuration: `${9 + rand(i, 4) * 10}s`,
              animationDelay: `${-rand(i, 5) * 18}s`,
              "--drift": `${(rand(i, 6) - 0.5) * 80}px`,
            }}
          />
        );
      })}
    </div>
  );
}

const BULBS = ["#D62839", "#F0B429", "#2BB673", "#2D8CFF", "#FF7AA8", "#FF8A3D"];

/** A strand of twinkling lights hung under the header. */
export function StringLights() {
  if (!isHoliday()) return null;
  const n = 26;
  return (
    <div aria-hidden className="pointer-events-none relative h-5 overflow-hidden">
      <svg className="absolute inset-x-0 top-0 h-3 w-full" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path d="M0 1 Q 2 6 4 1 T 8 1 T 12 1 T 16 1 T 20 1 T 24 1 T 28 1 T 32 1 T 36 1 T 40 1 T 44 1 T 48 1 T 52 1 T 56 1 T 60 1 T 64 1 T 68 1 T 72 1 T 76 1 T 80 1 T 84 1 T 88 1 T 92 1 T 96 1 T 100 1" fill="none" stroke="#124234" strokeOpacity="0.55" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-[3px] flex justify-between px-[1%]">
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            className="bulb"
            style={{
              background: BULBS[i % BULBS.length],
              color: BULBS[i % BULBS.length],
              animationDelay: `${(i % 5) * 0.35}s`,
              marginTop: i % 2 ? 4 : 1,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* Little sticker shapes — the same playful outlines the printer makes. */
const SHAPES = {
  star: (c) => <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill={c} stroke="#221E1C" strokeWidth="1.2" strokeLinejoin="round" />,
  heart: (c) => <path d="M12 20s-7-4.4-9-9a4.6 4.6 0 0 1 9-2 4.6 4.6 0 0 1 9 2c-2 4.6-9 9-9 9z" fill={c} stroke="#221E1C" strokeWidth="1.2" strokeLinejoin="round" />,
  tree: (c) => (
    <g stroke="#221E1C" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M12 2l5 7h-3l4 6h-4l3 5H7l3-5H6l4-6H7z" fill={c} />
      <rect x="10.5" y="20" width="3" height="2.5" fill="#B8892C" />
    </g>
  ),
  ornament: (c) => (
    <g stroke="#221E1C" strokeWidth="1.2">
      <rect x="10" y="3" width="4" height="3" rx="0.6" fill="#F0B429" />
      <circle cx="12" cy="14" r="8" fill={c} />
      <path d="M5 13c3 2 11 2 14 0" fill="none" stroke="#fff" strokeWidth="1.4" />
    </g>
  ),
  snow: (c) => (
    <g stroke={c} strokeWidth="2" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
    </g>
  ),
  gift: (c) => (
    <g stroke="#221E1C" strokeWidth="1.2" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="12" rx="1.5" fill={c} />
      <rect x="2" y="6" width="20" height="4" rx="1" fill={c} />
      <path d="M12 6v15" stroke="#fff" strokeWidth="2.2" />
      <path d="M12 6c-2-4-6-4-6-1.5S10 6 12 6zm0 0c2-4 6-4 6-1.5S14 6 12 6z" fill="#F0B429" />
    </g>
  ),
};

export function StickerShape({ shape = "star", color = "#F0B429", size = 28, className = "", style }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={className} style={style}>
      {SHAPES[shape](color)}
    </svg>
  );
}

/**
 * Floating sticker confetti for a light section. Year-round shapes (stars, hearts) always;
 * trees, ornaments and gifts join in during the holiday window.
 */
export function Confetti({ items }) {
  const xmas = isHoliday();
  const list = items.filter((it) => xmas || !["tree", "ornament", "gift", "snow"].includes(it.shape));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {list.map((it, i) => (
        <StickerShape
          key={i}
          shape={it.shape}
          color={it.color}
          size={it.size || 30}
          className="confetti-float absolute drop-shadow-[0_6px_8px_rgba(34,30,28,0.18)]"
          style={{ ...it.pos, animationDelay: `${-i * 1.3}s`, "--rot": `${it.rot || 0}deg` }}
        />
      ))}
    </div>
  );
}

/**
 * A wavy edge so a coloured band flows out of the section above it instead of hard-cutting.
 * Put it inside a `relative` section; it hangs off the section's top edge in the section's colour.
 */
export function Wave({ fill = "#FFF9F0", edge = "top" }) {
  const pos = edge === "top" ? "bottom-full -mb-px" : "top-full -mt-px rotate-180";
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 z-10 h-6 overflow-hidden leading-[0] sm:h-10 ${pos}`}>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 60V30c100-26 200-26 300 0s200 26 300 0 200-26 300 0 200 26 300 0v30z" fill={fill} />
      </svg>
    </div>
  );
}
