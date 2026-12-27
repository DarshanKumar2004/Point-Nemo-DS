import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BuyBox, { useBuy, useSelection } from "@/components/BuyBox";
import Extras from "@/components/Extras";
import Film from "@/components/Film";
import Gallery from "@/components/Gallery";
import { FULL_SET, SET_PICTURE } from "@/data/gallery";
import { DOES, DOES_NOT, FAQS, REVIEWS, SPECS, TRIMMER, VERSUS, money } from "@/data/trimmer";
import { trackViewContent } from "@/lib/pixel";

/** Phone buy bar: shows once the first button has scrolled up out of sight. */
function BuyBar({ pick, button }) {
  const { buy, busy } = useBuy(pick);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(button.current);
    return () => io.disconnect();
  }, [button]);
  return (
    <div className={`buybar ${show ? "on" : ""}`} aria-hidden={!show}>
      <p>{pick.set.name}<span><strong>{money(pick.total)}</strong></span></p>
      <button type="button" className="btn" onClick={buy} disabled={busy} tabIndex={show ? 0 : -1}>{busy ? "Adding…" : "Add to cart"}</button>
    </div>
  );
}

function Reviews() {
  if (!REVIEWS.count) return null;
  return (
    <section className="band petal" id="reviews">
      <div className="wrap narrow">
        <h2>From people who bought it</h2>
        <ul className="reviews">
          {REVIEWS.items.map((r) => (
            <li key={`${r.name}-${r.date}`}><p>{r.text}</p><p className="fine">{r.name}, {r.date}. {r.stars} out of 5</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Product() {
  const [params] = useSearchParams();
  const pick = useSelection(params.get("set"));
  const button = useRef(null);
  const [show, setShow] = useState(null);

  // Choosing the largest set shows the picture with everything in it.
  const choose = (id) => {
    pick.setChoice(id);
    if (id === "ritual" && FULL_SET) setShow((s) => ({ at: SET_PICTURE, colour: s?.colour }));
  };

  useEffect(() => {
    document.title = `${TRIMMER.name} | Point Nemo`;
    trackViewContent();
  }, []);

  return (
    <>
      <section className="product">
        <div className="wrap product-in">
          {/* The opening picture follows the color, so a color tap brings it back into view. */}
          <Gallery colour={show?.colour ?? "black"} show={show} />
          <BuyBox pick={{ ...pick, setChoice: choose }} buttonRef={button} onColour={(colour) => setShow({ at: 0, colour })} />
        </div>
      </section>

      <section className="film-band dark" aria-labelledby="film-title">
        <div className="film-in">
          <div className="film-words">
            <h2 id="film-title">See it up close</h2>
            <p>The trimmer in use, its clear chamber and all four colors.</p>
            <p><Link to="/#how">See how to use it</Link></p>
            <p className="fine">This film is made with AI, so details can differ from the real trimmer.</p>
          </div>
          <Film />
        </div>
      </section>

      <Extras pick={pick} />

      <Reviews />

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
        <div className="wrap narrow">
          <h2>The details</h2>
          <dl className="specs">
            {SPECS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="fine after-specs">
            Our scene pictures and the short film, the women in them included, are made with AI from photos of the real products. The plain color pictures and the dark close-ups are the makers' own, cut out, enlarged or sharpened.
          </p>
        </div>
      </section>

      <section className="band petal" id="questions">
        <div className="wrap narrow">
          <h2>Questions</h2>
          {FAQS.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          <p className="after">Something else? <Link to="/contact">Send us a message</Link>.</p>
        </div>
      </section>

      <section className="band" aria-labelledby="versus-title">
        <div className="wrap narrow">
          <h2 id="versus-title">At home or at the salon?</h2>
          <table className="versus">
            <thead>
              <tr><td /><th scope="col">Point Nemo</th><th scope="col">Salon trim</th></tr>
            </thead>
            <tbody>
              {VERSUS.map(([what, ours, salon]) => <tr key={what}><th scope="row">{what}</th><td>{ours}</td><td>{salon}</td></tr>)}
            </tbody>
          </table>
          <p className="fine">Want a new shape? That's still one for your stylist.</p>
        </div>
      </section>
      <BuyBar pick={pick} button={button} />
    </>
  );
}
