import { useEffect, useRef, useState } from "react";
import HeroArt from "@/art/HeroArt";
import TrimmerArt from "@/art/TrimmerArt";
import { GALLERY } from "@/data/gallery";
import { COLOURS } from "@/data/trimmer";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays by itself, silently, only while it is the picture on show. */
function Film({ item, on }) {
  const video = useRef(null);
  useEffect(() => {
    const v = video.current;
    if (!on) v.pause();
    else if (!still()) v.play().catch(() => {});
  }, [on]);
  return <video ref={video} src={item.src} poster={item.poster} muted playsInline controls preload="none" aria-label={item.alt} />;
}

const Lineup = () => (
  <div className="g-lineup">{COLOURS.map((c) => <TrimmerArt key={c.id} colour={c.id} title={`The trimmer in ${c.name.toLowerCase()}`} />)}</div>
);

function Thumb({ item, colour }) {
  if (item.kind === "hero" || item.kind === "lineup") return <span className="g-mini"><TrimmerArt colour={item.kind === "hero" ? colour : "pink"} />{item.kind === "lineup" && <TrimmerArt colour="red" />}</span>;
  return <img src={item.poster || item.src} alt="" />;
}

/** Swipe on a phone, click the small pictures on a computer. `show` = { at } jumps to a picture. */
export default function Gallery({ colour, show }) {
  const rail = useRef(null);
  const [at, setAt] = useState(0);

  const go = (i) => {
    const slide = rail.current?.children[i];
    if (slide) rail.current.scrollTo({ left: slide.offsetLeft - rail.current.offsetLeft, behavior: still() ? "instant" : "smooth" });
  };
  useEffect(() => { if (show) go(show.at); }, [show]);

  const onScroll = () => {
    const el = rail.current;
    // The last slides can't reach the left edge, so the end of the rail counts as the last one.
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) { setAt(GALLERY.length - 1); return; }
    const from = el.offsetLeft + el.scrollLeft;
    let best = 0;
    [...el.children].forEach((c, i) => { if (Math.abs(c.offsetLeft - from) < Math.abs(el.children[best].offsetLeft - from)) best = i; });
    setAt(best);
  };

  return (
    <div className="gallery" role="group" aria-label="Pictures of the trimmer">
      <div className="g-frame">
        <ul className="g-rail" ref={rail} onScroll={onScroll} tabIndex={0} aria-label="Swipe or use the arrow keys to see more">
          {GALLERY.map((g, i) => (
            <li key={g.id} className={g.small ? "small" : undefined}>
              {g.kind === "hero" ? <HeroArt colour={colour} />
                : g.kind === "film" ? <Film item={g} on={at === i} />
                : g.kind === "lineup" ? <Lineup />
                : <img src={g.src} alt={g.alt} loading={i > 1 ? "lazy" : undefined} draggable="false" />}
            </li>
          ))}
        </ul>
        <p className="g-count" aria-live="polite"><span className="sr">{GALLERY[at].label}, picture </span>{at + 1} / {GALLERY.length}</p>
      </div>
      <div className="g-thumbs">
        {GALLERY.map((g, i) => (
          <button type="button" key={g.id} aria-label={g.label} aria-current={i === at} onClick={() => go(i)}><Thumb item={g} colour={colour} /></button>
        ))}
      </div>
    </div>
  );
}
