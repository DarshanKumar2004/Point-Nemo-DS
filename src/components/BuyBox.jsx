import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/pixel";
import { COLOURS, DELIVERY, PREVIEW, REVIEWS, SETS, TRIMMER, addOns, arrival, launchOffer, money, setById } from "@/data/trimmer";

/** What the shopper has picked: a set, a color for each trimmer in it, and any extras. */
export function useSelection(first) {
  const [choice, setChoice] = useState(setById(first) ? first : "everyday");
  const [colours, setColours] = useState(["black", "red"]);
  const [ticked, setTicked] = useState([]);
  const set = setById(choice);
  // The Full Ritual already holds the clips.
  const extras = set.extras ? [] : addOns.filter((a) => ticked.includes(a.id));
  return {
    set,
    setChoice,
    colours,
    setColourAt: (i, id) => setColours((cs) => cs.map((c, n) => (n === i ? id : c))),
    extras,
    toggleExtra: (id) => setTicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id])),
    total: extras.reduce((n, a) => n + Number(a.price), set.price),
  };
}

/** Add the selection to the Wix cart: one line per color, then the extras. */
export function useBuy({ set, colours, extras, total }) {
  const { addToCart, loading } = useCart();
  const [adding, setAdding] = useState(false);
  const buy = async () => {
    if (loading || adding) return;
    setAdding(true);
    try {
      const counts = new Map();
      colours.slice(0, set.trimmers).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
      const items = [...counts].map(([id, n]) => [TRIMMER.wixId, COLOURS.find((c) => c.id === id)?.variantId, n]);
      [set.extras, ...extras].filter(Boolean).forEach((a) => items.push([a.wixId || a.id, a.variantId, 1]));
      for (const [product, variant, n] of items) {
        // null means Wix refused it and the cart is already showing why.
        if ((await addToCart(product, variant || undefined, n)) === null) return;
      }
      trackAddToCart(set.trimmers, total);
    } finally {
      setAdding(false);
    }
  };
  return { buy, busy: loading || adding };
}

function Swatches({ value, onPick, name, label }) {
  return (
    <fieldset className="swatches">
      <legend>{label}: <strong>{COLOURS.find((c) => c.id === value)?.name}</strong></legend>
      <div>
        {COLOURS.map((c) => (
          <label key={c.id} title={c.name}>
            <input type="radio" name={name} value={c.id} checked={c.id === value} onChange={() => onPick(c.id)} aria-label={c.name} />
            <span style={{ background: c.swatch }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Real reviews once there are any. Until then, the promise we can keep today. */
function Trust() {
  if (REVIEWS.count > 0) {
    return <a className="trust" href="#reviews"><span className="stars" aria-hidden="true">★</span> {REVIEWS.average.toFixed(1)} from {REVIEWS.count} buyer{REVIEWS.count === 1 ? "" : "s"}</a>;
  }
  return <a className="trust" href="#promise">30-day refund, nothing to post back</a>;
}

function Sets({ set, setChoice }) {
  if (SETS.length < 2) return null;
  return (
    <fieldset className="sets">
      <legend className="sr">Choose a set</legend>
      {SETS.map((s) => (
        <label key={s.id} className={s.id === set.id ? "on" : ""}>
          <input type="radio" name="set" className="sr" checked={s.id === set.id} onChange={() => setChoice(s.id)} />
          <strong>{s.name}</strong>
          <span>{money(s.price)}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Small extras, added with a tick. Nothing is ticked for the shopper. */
function AddOns({ set, extras, toggleExtra }) {
  if (set.extras) return null;
  return addOns.map((a) => (
    <label className="addon" key={a.id}>
      <input type="checkbox" checked={extras.includes(a)} onChange={() => toggleExtra(a.id)} />
      {a.photo && <img src={a.photo} alt="" />}
      <span><strong>Add {a.name}</strong><small>{a.line}</small>{PREVIEW && <span className="tag">Not confirmed yet</span>}</span>
      <strong>+{money(a.price)}</strong>
    </label>
  ));
}

export default function BuyBox({ pick, onColour, buttonRef }) {
  const { buy, busy } = useBuy(pick);
  const { set, colours, setColourAt, total } = pick;
  const launch = launchOffer();
  return (
    <div className="buy">
      <div className="buy-head">
        <h1>{TRIMMER.name}</h1>
        <Trust />
        <p className="price">
          <strong>{money(set.price)}</strong>
          {set.save > 0 && !set.extras && <s><span className="sr">Bought one at a time: </span>{money(set.apart)}</s>}
          {set.save > 0 && <em>Save {money(set.save)}{set.extras ? " on the trimmers" : ""}</em>}
          {set.save === 0 && launch && <span>until {launch.until}, then {money(launch.laterPrice)}</span>}
        </p>
      </div>
      <Sets {...pick} />
      {SETS.length > 1 && <p className="in-set">{set.line}.{PREVIEW && set.proposal && <> <span className="tag">Proposal, not confirmed</span></>}</p>}
      {COLOURS.length > 1 && Array.from({ length: set.trimmers }, (_, i) => (
        <Swatches key={i} name={`c${i}`} label={set.trimmers > 1 ? `Color ${i + 1}` : "Color"} value={colours[i]} onPick={(id) => { setColourAt(i, id); onColour?.(id); }} />
      ))}
      <button type="button" className="btn wide" ref={buttonRef} onClick={buy} disabled={busy}>
        {busy ? "Adding…" : `Add to cart, ${money(total)}`}
      </button>
      <AddOns {...pick} />
      <ul className="promise" id="promise">
        <li><strong>Free shipping.</strong> Order today and it reaches a US address {arrival()}. {DELIVERY.faster}</li>
        <li><strong>30 days to change your mind.</strong> We refund you, and you don't post anything back.</li>
      </ul>
    </div>
  );
}
