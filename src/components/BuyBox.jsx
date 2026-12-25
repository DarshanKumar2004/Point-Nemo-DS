import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/pixel";
import PieceArt from "@/art/PieceArt";
import Swatches from "@/components/Swatches";
import { Check } from "@/components/Icons";
import { COLOURS, DELIVERY, REVIEWS, SETS, TRIMMER, addOns, arrival, cartId, cartVariant, matching, money, piecePrice, setById } from "@/data/trimmer";

/** What the shopper has picked: a set, a color for every piece in it, and any extras. */
export function useSelection(first) {
  const [choice, setChoice] = useState(setById(first) ? first : "everyday");
  const [colours, setColours] = useState(["black", "red"]);
  const [own, setOwn] = useState({});
  const [ticked, setTicked] = useState([]);
  const set = setById(choice);
  const extras = addOns.filter((p) => !p.setOnly && ticked.includes(p.id) && !set.items.includes(p));
  return {
    set,
    setChoice,
    colours,
    setColourAt: (i, id) => setColours((cs) => cs.map((c, n) => (n === i ? id : c))),
    // A piece follows the first trimmer until the shopper picks its color.
    colourOf: (p) => own[p.id] ?? matching(p, colours[0]),
    setColourOf: (p, id) => setOwn((o) => ({ ...o, [p.id]: id })),
    extras,
    toggleExtra: (id) => setTicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id])),
    total: extras.reduce((n, p) => n + piecePrice(p, set.trimmers), set.price),
  };
}

/** Add the selection to the Wix cart. Every piece is its own line in its own color. */
export function useBuy({ set, colours, colourOf, extras, total }) {
  const { addToCart, loading } = useCart();
  const [adding, setAdding] = useState(false);
  const buy = async () => {
    if (loading || adding) return;
    setAdding(true);
    try {
      const counts = new Map();
      colours.slice(0, set.trimmers).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
      const items = [...counts].map(([id, quantity]) => ({ product: TRIMMER.wixId, variant: cartVariant(COLOURS.find((c) => c.id === id)), quantity }));
      [...set.items, ...extras].forEach((p) => items.push({ product: cartId(p), variant: cartVariant(p.colours.find((c) => c.id === colourOf(p))), quantity: p.units }));
      // null means Wix refused it and the cart is already showing why.
      if ((await addToCart(items)) === null) return;
      trackAddToCart(set.trimmers, total);
    } finally {
      setAdding(false);
    }
  };
  return { buy, busy: loading || adding };
}

/**
 * Colors for everything in the set. One trimmer has a single row. A larger set shows its pieces side
 * by side, each in its color, and the row below changes the one that is picked: the height stays the
 * same however many pieces there are, so the price and button stay on the first screen.
 */
function Colours({ set, colours, setColourAt, colourOf, setColourOf, onColour }) {
  const [at, setAt] = useState("t0");
  const slots = [
    ...colours.slice(0, set.trimmers).map((value, i) => ({
      id: `t${i}`, art: "trimmer", options: COLOURS, value,
      label: set.trimmers > 1 ? `Trimmer ${i + 1}` : "Color",
      pick: (id) => { setColourAt(i, id); onColour?.(id); },
    })),
    ...set.items.filter((p) => p.colours.length > 1).map((p) => ({
      id: p.id, art: p.id, options: p.colours, value: colourOf(p), label: p.short, pick: (id) => setColourOf(p, id),
    })),
  ].filter((s) => s.options.length);
  // A piece that comes in one color is shown with the rest, but there is nothing to pick.
  const plain = set.items.filter((p) => p.colours.length < 2);
  const now = slots.find((s) => s.id === at) ?? slots[0];
  if (!now) return null;
  return (
    <div className="colours">
      {slots.length > 1 && (
        <div className="slots" role="group" aria-label="Pick a piece to change its color">
          {slots.map((s) => {
            const colour = s.options.find((c) => c.id === s.value);
            return (
              <button type="button" key={s.id} aria-pressed={s === now} aria-label={`${s.label}, ${colour.name}`} onClick={() => setAt(s.id)}>
                <PieceArt kind={s.art} colour={colour.id} />
                <span>{s.label}</span>
              </button>
            );
          })}
          {plain.map((p) => (
            <p key={p.id}><PieceArt kind={p.id} /><span>{p.short}</span><span className="sr"> included</span></p>
          ))}
        </div>
      )}
      <Swatches name={`colour-${now.id}`} label={now.label} quiet={slots.length > 1} options={now.options} value={now.value} onPick={now.pick} />
    </div>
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
          <small>{s.tag}</small>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * What can be added to the picked set with a tick, or that it's already in there. Nothing is ticked for
 * the shopper, and the pieces that only come in a set are never offered here.
 */
function AddOns({ set, setChoice, extras, toggleExtra, colourOf, setColourOf }) {
  const full = SETS.at(-1);
  return addOns.filter((p) => !p.setOnly).map((p) => (set.items.includes(p) ? (
    <div className="addon has" key={p.id}>
      <p>
        <Check />
        <PieceArt kind={p.id} colour={colourOf(p)} />
        <span><strong>{p.name}</strong><small>Comes with {set.name}</small></span>
        <strong>Included</strong>
      </p>
    </div>
  ) : (
    <div className="addon" key={p.id}>
      <label>
        <input type="checkbox" checked={extras.includes(p)} onChange={() => toggleExtra(p.id)} />
        <PieceArt kind={p.id} colour={colourOf(p)} />
        <span><strong><span className="sr">Add </span>{p.name}</strong><small>{p.line}</small></span>
        <strong>+{money(piecePrice(p, set.trimmers))}</strong>
      </label>
      {extras.includes(p) && p.colours.length > 0 && (
        <Swatches name={`extra-${p.id}`} label="Color" quiet options={p.colours} value={colourOf(p)} onPick={(id) => setColourOf(p, id)} />
      )}
      {set.trimmers > 1 && full.items.includes(p) && (
        <p className="addon-tip">{full.name} includes the case and a scrunchie. <button type="button" className="link" onClick={() => setChoice(full.id)}>See it for {money(full.price)}</button></p>
      )}
    </div>
  )));
}

export default function BuyBox({ pick, onColour, buttonRef }) {
  const { buy, busy } = useBuy(pick);
  const { set, total } = pick;
  return (
    <div className="buy">
      <div className="buy-head">
        <h1>{TRIMMER.name}</h1>
        <Trust />
        <p className="price">
          <strong>{money(set.price)}</strong>
          {set.off > 0 && <><s><span className="sr">Compared with </span>{money(set.apart)}</s><em>{set.off}% off</em></>}
        </p>
        {set.off > 0 && (
          <p className="against">{set.against}</p>
        )}
      </div>
      <Sets {...pick} />
      {SETS.length > 1 && <p className="in-set">{set.line}.</p>}
      <Colours {...pick} onColour={onColour} />
      <button type="button" className="btn wide" ref={buttonRef} onClick={buy} disabled={busy}>
        {busy ? "Adding…" : `Add to cart, ${money(total)}`}
      </button>
      <AddOns {...pick} />
      {addOns.length > 0 && <p className="see-extras"><a href="#extras">See the {addOns.map((p) => p.short.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")} up close</a></p>}
      <ul className="promise" id="promise">
        <li><strong>Free shipping</strong> to {DELIVERY.where}. A US order placed today should arrive {arrival()}. {DELIVERY.faster}</li>
        <li><strong>30 days to change your mind.</strong> We refund you, and you don't post anything back.</li>
      </ul>
    </div>
  );
}
