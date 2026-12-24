import { useId } from "react";

// A drawing of our model (S666): curved wand, smoked clear head, metal collar, light side rail.
const BODY = {
  black: ["#08070A", "#2A262E", "#6D6674", "#17141A"],
  red: ["#4E0313", "#A80D2B", "#EE6A7E", "#6E0619"],
  pink: ["#C77487", "#EFA9B8", "#FFE3E8", "#D58799"],
  white: ["#BDB5BA", "#F1EDEF", "#FFFFFF", "#CFC7CC"],
};

// Clippings in the chamber, in the order they land.
const CLIPS = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const row = Math.floor(i / 9);
  return { x: 100 + Math.cos(a) * 30, y: 222 - row * 9 - (i % 4) * 2, r: (i * 53) % 180 };
});

export default function TrimmerArt({ colour = "black", fill = 0, title, className }) {
  const id = useId().replace(/:/g, "");
  const [deep, base, shine, low] = BODY[colour] || BODY.black;
  const shown = Math.round(fill * CLIPS.length);
  return (
    <svg className={className} viewBox="0 0 200 760" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" x2="1">
          <stop offset="0" stopColor={deep} />
          <stop offset=".16" stopColor={base} />
          <stop offset=".3" stopColor={shine} />
          <stop offset=".42" stopColor={base} />
          <stop offset=".78" stopColor={low} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}m`} x1="0" x2="1">
          <stop offset="0" stopColor="#8E8587" />
          <stop offset=".2" stopColor="#FBF7F6" />
          <stop offset=".45" stopColor="#CFC6C6" />
          <stop offset=".7" stopColor="#F4EEED" />
          <stop offset="1" stopColor="#7F7678" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" x2="1">
          <stop offset="0" stopColor="#2A1F26" stopOpacity=".78" />
          <stop offset=".2" stopColor="#CDBFC5" stopOpacity=".5" />
          <stop offset=".5" stopColor="#5B4C54" stopOpacity=".42" />
          <stop offset="1" stopColor="#1C1318" stopOpacity=".82" />
        </linearGradient>
      </defs>
      {/* body */}
      <path d="M46 286 C46 372 62 420 60 520 L56 706 Q56 738 86 740 L126 740 Q154 738 154 706 L156 520 C156 420 154 372 154 286 Z" fill={`url(#${id}b)`} />
      <path d="M92 470 h16 a8 8 0 0 1 8 8 v64 a8 8 0 0 1 -8 8 h-16 a8 8 0 0 1 -8 -8 v-64 a8 8 0 0 1 8 -8Z" fill={deep} opacity=".55" />
      <rect x="89" y="476" width="22" height="30" rx="6" fill={`url(#${id}m)`} />
      {/* head: cartridge behind smoked glass */}
      <rect x="66" y="62" width="68" height="172" rx="6" fill="#120B10" />
      <rect x="76" y="70" width="10" height="156" fill="#D9D0D2" />
      <path d={Array.from({ length: 26 }, (_, i) => `M86 ${74 + i * 5.9}h9`).join("")} stroke="#D9D0D2" strokeWidth="2.4" />
      <rect x="108" y="70" width="16" height="156" fill="#3B3036" />
      <path d={Array.from({ length: 13 }, (_, i) => `M108 ${78 + i * 11.6}l16 6`).join("")} stroke="#A99DA2" strokeWidth="1.6" />
      {CLIPS.slice(0, shown).map((c, i) => (
        <path key={i} d="M-7 0q7 -4 14 0" transform={`translate(${c.x} ${c.y}) rotate(${c.r})`} stroke="#8E2742" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      ))}
      <path d="M46 246 V70 Q46 22 100 22 Q154 22 154 70 V246 Z" fill={`url(#${id}g)`} />
      <path d="M58 236 V74 Q60 40 86 33" stroke="#fff" strokeOpacity=".62" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M143 226 V84" stroke="#fff" strokeOpacity=".22" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* metal collar */}
      <path d="M46 240 H154 V292 Q154 312 132 312 H68 Q46 312 46 292 Z" fill={`url(#${id}m)`} />
      <circle cx="100" cy="274" r="4.5" fill="#1A1014" />
      {/* side rail */}
      <path d="M150 96 q10 4 10 20 V330 q0 14 -8 16 Z" fill="#EDE6E7" />
      <path d="M154 420 q7 4 6 18 L158 610 q-1 10 -5 12 Z" fill="#EDE6E7" opacity=".85" />
      <ellipse cx="136" cy="690" rx="8" ry="11" fill={`url(#${id}m)`} />
    </svg>
  );
}
