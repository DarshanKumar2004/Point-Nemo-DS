import { useCallback, useEffect, useRef, useState } from "react";
import HeroArt from "@/art/HeroArt";
import TrimmerArt from "@/art/TrimmerArt";
import { Enlarge } from "@/components/Icons";
import Lightbox from "@/components/Lightbox";
import { GALLERY } from "@/data/gallery";
import { COLOURS } from "@/data/trimmer";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Lineup = () => (
  <div className="g-lineup studio">{COLOURS.map((c) => <TrimmerArt key={c.id} colour={c.id} title={`The trimmer in ${c.name.toLowerCase()}`} />)}</div>
);

function Thumb({ item, colour }) {
  if (item.kind === "hero") return <span className="g-mini"><TrimmerArt colour={colour} /></span>;
  if (item.kind === "lineup") return <span className="g-mini studio">{COLOURS.map((c) => <TrimmerArt key={c.id} colour={c.id} />)}</span>;
  return <img src={item.src} alt="" />;
}

const Picture = ({ item, colour, lazy }) => (item.kind === "hero" ? <HeroArt colour={colour} />
  : item.kind === "lineup" ? <Lineup />
  : <img src={item.src} alt={item.alt} loading={lazy ? "lazy" : undefined} draggable="false" />);

/** Swipe on a phone, click the small pictures on a computer. `show` = { at } jumps to a picture. A tap enlarges. */
export default function Gallery({ colour, show }) {
  const rail = useRef(null);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(null);

  const go = (i, jump) => {
    const slide = rail.current?.children[i];
    if (slide) rail.current.scrollTo({ left: slide.offsetLeft - rail.current.offsetLeft, behavior: jump || still() ? "instant" : "smooth" });
  };
  // Closing the large view leaves the gallery on the picture that was open.
  const close = useCallback((i) => {
    setOpen(null);
    go(i, true);
    rail.current?.children[i]?.querySelector(".g-open").focus({ preventScroll: true });
  }, []);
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
            <li key={g.id}>
              <Picture item={g} colour={colour} lazy={i > 1} />
              <button type="button" className="g-open" aria-label={`Enlarge: ${g.label}`} onClick={() => setOpen(i)}><span><Enlarge /></span></button>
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
      {open !== null && <Lightbox start={open} draw={(g) => <Picture item={g} colour={colour} />} onClose={close} />}
    </div>
  );
}
