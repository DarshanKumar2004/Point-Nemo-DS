/** A small drawing of each piece, filled with the color picked for it. */
const ring = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * Math.PI * 2;
  return [20 + Math.cos(a) * 11.5, 20 + Math.sin(a) * 11.5];
});

export default function PieceArt({ kind, colour = "#C9A4AC" }) {
  const line = { stroke: "#2e0715", strokeOpacity: 0.4, strokeWidth: 1 };
  return (
    <svg viewBox="0 0 40 40" className="piece" aria-hidden="true">
      {kind === "trimmer" && (
        <g {...line} transform="rotate(24 20 20)">
          <rect x="14.5" y="2" width="11" height="36" rx="4.5" fill={colour} />
          <path d="M14.5 14V6.5a4.5 4.5 0 0 1 4.5-4.5h2a4.5 4.5 0 0 1 4.5 4.5V14Z" fill="#fff" fillOpacity="0.45" />
          <rect x="14.5" y="13" width="11" height="4" fill="#d9cdbd" />
        </g>
      )}
      {kind === "clips" && (
        <g {...line} fill={colour}>
          {[-12, 0, 12, 24].map((r) => <path key={r} transform={`rotate(${r} 20 44)`} d="M17.5 10.5a2.5 2.5 0 0 1 5 0L21.5 34h-3Z" />)}
        </g>
      )}
      {kind === "scrunchie" && (
        <g {...line} fill={colour}>
          {ring.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.2" />)}
          <circle cx="20" cy="20" r="11.5" fill="none" stroke={colour} strokeOpacity="1" strokeWidth="7" />
          <circle cx="20" cy="20" r="7" fill="#fff" stroke="none" />
        </g>
      )}
      {kind === "case" && (
        <g {...line}>
          <rect x="3" y="11" width="34" height="19" rx="4" fill={colour} />
          <path d="M3 17h34M31 17v4.5" fill="none" strokeOpacity="0.8" />
        </g>
      )}
    </svg>
  );
}
