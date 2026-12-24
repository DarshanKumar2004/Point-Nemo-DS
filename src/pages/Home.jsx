import { useEffect } from "react";
import { Link } from "react-router-dom";
import HeroArt from "@/art/HeroArt";
import GlideDemo from "@/art/GlideDemo";
import TrimmerArt from "@/art/TrimmerArt";
import fullSet from "@/assets/full-set.webp";
import selfUse from "@/assets/self-use.webp";
import { COLOURS, COMPARED, LAUNCH, PRODUCT_PATH, REGULAR, SETS, STEPS, TRIMMER, money, setById } from "@/data/trimmer";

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

/** Each set on its own row, opening the product page with that set picked. */
function SetList() {
  return (
    <ul className="set-list">
      {SETS.map((s) => (
        <li key={s.id}>
          <Link to={`${PRODUCT_PATH}?set=${s.id}`}>
            <span className="set-name">{s.name}</span>
            <span className="set-line">{s.line}</span>
            <span className="set-price"><strong>{money(s.price)}</strong>{s.off > 0 && <><s><span className="sr">Compared with </span>{money(s.apart)}</s><em>{s.off}% off</em></>}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  useEffect(() => { document.title = "Point Nemo | Trim the split ends. Keep the length."; }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1><span>Trim the split ends.</span> <span>Keep the length.</span></h1>
            <p className="lede">
              A cordless trimmer that takes off only the tips that stick out. Growing it out no longer means giving inches back at every trim.
            </p>
            <div className="hero-go">
              <Link to={PRODUCT_PATH} className="btn">Shop the trimmer, {money(TRIMMER.price)}</Link>
              <a href="#try" className="btn btn-line">Try it on a lock of hair</a>
            </div>
            {LAUNCH && <p className="fine">Launch price. The regular price is {money(REGULAR)}. Free shipping.</p>}
          </div>
        </div>
        <HeroArt colour="black" />
      </section>

      <section className="band petal" id="try">
        <div className="wrap">
          <div className="head">
            <h2>Glide it down. Watch what it catches.</h2>
            <p>Slide anywhere on the hair. The long strands pass straight through, and the split tips don't. Slide back and they grow in again.</p>
          </div>
          <GlideDemo colour="black" />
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

      <section className="band blush close" id="sets">
        <div className="wrap close-in">
          <div>
            <h2>Keep growing it.</h2>
            <div className="lineup">{COLOURS.map((c) => <TrimmerArt key={c.id} colour={c.id} title={`The trimmer in ${c.name.toLowerCase()}`} />)}</div>
            {setById("ritual") && (
              <figure className="set-pic">
                <img className="pic" src={fullSet} width="1080" height="1350" loading="lazy" alt="A woman trimming her own hair with everything in The Full Ritual around her: two trimmers, four clips, a zip case and a scrunchie" />
                <figcaption className="fine">Everything in The Full Ritual, in use.</figcaption>
              </figure>
            )}
          </div>
          <div>
            <SetList />
            <Link to={PRODUCT_PATH} className="btn wide">Choose your colors</Link>
            <p className="fine">Struck-out prices are the same {COMPARED}.</p>
            <p className="fine">Our scene pictures, the women in them included, are made with AI from photos of the real products. The color pictures are the maker's own.</p>
          </div>
        </div>
      </section>
    </>
  );
}
