import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import HeroArt from "@/art/HeroArt";
import GlideDemo from "@/art/GlideDemo";
import TrimmerArt from "@/art/TrimmerArt";
import BuyBox, { useBuy, useSelection } from "@/components/BuyBox";
import selfUse from "@/assets/self-use.webp";
import chamber from "@/assets/chamber.webp";
import { COLOURS, DOES, DOES_NOT, FAQS, SPECS, STEPS, TRIMMER, money } from "@/data/trimmer";
import { trackViewContent } from "@/lib/pixel";

/** Three months of average growth, and what is left of it after each kind of trim. */
function Growth() {
  const rows = [
    { label: "Three months of growth", value: "1.5 in", w: 100, tone: "full" },
    { label: "Left after a one-inch trim", value: "0.5 in", w: 33.3, tone: "cut" },
    { label: "Left after trimming only the tips that stick out", value: "Nearly all of it", w: 97, tone: "full" },
  ];
  return (
    <div className="growth">
      {rows.map((r) => (
        <div className="grow-row" key={r.label}>
          <p><span>{r.label}</span><strong>{r.value}</strong></p>
          <div className="grow-track"><div className={`grow-bar ${r.tone}`} style={{ width: `${r.w}%` }} /></div>
        </div>
      ))}
      <p className="fine">Based on average growth of about half an inch a month. Yours may be faster or slower.</p>
    </div>
  );
}

/** Phone buy bar: shows once the first button has scrolled away, hides again by the last one. */
function BuyBar({ pick, watch }) {
  const { buy, busy } = useBuy(pick);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setShow(seen.size === 0);
    });
    watch.forEach((r) => r.current && io.observe(r.current));
    return () => io.disconnect();
  }, []);
  return (
    <div className={`buybar ${show ? "on" : ""}`} aria-hidden={!show}>
      <p>
        {pick.kit ? "The kit" : pick.qty === 1 ? "Split end trimmer" : `${pick.qty} trimmers`}
        <span><strong>{money(pick.total)}</strong>{pick.total === pick.tier.price && pick.tier.apart > pick.tier.price && <s>{money(pick.tier.apart)}</s>}</span>
      </p>
      <button type="button" className="btn" onClick={buy} disabled={busy} tabIndex={show ? 0 : -1}>{busy ? "Adding…" : "Add to cart"}</button>
    </div>
  );
}

export default function Home() {
  const pick = useSelection();
  const colour = pick.colours[0];
  const first = useRef(null);
  const last = useRef(null);

  useEffect(() => {
    document.title = `${TRIMMER.name} | Point Nemo`;
    trackViewContent();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1><span>Trim the split ends.</span> <span>Keep the length.</span></h1>
            <p className="lede">
              A cordless trimmer that takes off only the tips that stick out. Growing it out no longer means giving inches back at every trim.
            </p>
            <div ref={first}><BuyBox pick={pick} name="hero" /></div>
          </div>
        </div>
        <HeroArt colour={colour} />
      </section>

      <section className="band petal" id="try">
        <div className="wrap">
          <div className="head">
            <h2>Glide it down. Watch what it catches.</h2>
            <p>Drag the trimmer along the lock. The long strands pass straight through, and the split tips don't.</p>
          </div>
          <GlideDemo colour={colour} />
        </div>
      </section>

      <section className="band dark">
        <div className="wrap split">
          <div className="head">
            <h2>Half an inch a month is slow. Keep it.</h2>
            <p>
              Hair grows about six inches in a good year. Regular trims keep the ends neat, and they can also take back most of that new length.
            </p>
          </div>
          <Growth />
        </div>
      </section>

      <section className="band" id="how">
        <div className="wrap split">
          <img className="pic" src={selfUse} width="720" height="900" loading="lazy" alt="A woman holding the black trimmer to a section of her own long, dark hair by a window" />
          <div>
            <h2>A trim in front of your own mirror</h2>
            <ol className="steps">
              {STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.body}</p></li>)}
            </ol>
          </div>
        </div>
      </section>

      <section className="band petal">
        <div className="wrap split even">
          <div>
            <h2>What it does</h2>
            <ul className="does">{DOES.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
          <div>
            <h2>What it doesn't</h2>
            <ul className="does not">{DOES_NOT.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <img className="pic square" src={chamber} width="900" height="900" loading="lazy" alt="Close view of the clear chamber with fine clippings at the bottom" />
          <div>
            <h2>The details</h2>
            <dl className="specs">
              {SPECS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p className="fine after-specs">Our scene pictures, the woman in them included, are made with AI from photos of the real trimmer. The color pictures are the maker's own.</p>
          </div>
        </div>
      </section>

      <section className="band petal" id="questions">
        <div className="wrap narrow">
          <h2>Questions</h2>
          {FAQS.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          <p className="after">Something else? <Link to="/contact">Send us a message</Link>.</p>
        </div>
      </section>

      <section className="band blush close" id="buy">
        <div className="wrap close-in">
          <div>
            <h2>Keep growing it.</h2>
            <div className="lineup">{COLOURS.map((c) => <TrimmerArt key={c.id} colour={c.id} title={`The trimmer in ${c.name.toLowerCase()}`} />)}</div>
          </div>
          <div ref={last}><BuyBox pick={pick} name="close" /></div>
        </div>
      </section>
      <BuyBar pick={pick} watch={[first, last]} />
    </>
  );
}
