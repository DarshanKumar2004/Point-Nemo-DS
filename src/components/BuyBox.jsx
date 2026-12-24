import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/pixel";
import { COLOURS, DELIVERY, PREVIEW, TIERS, TRIMMER, addOns, arrival, launchOffer, money, tierFor } from "@/data/trimmer";

/** What the shopper has picked: how many, and a color for each one. */
export function useSelection() {
  const [qty, setQty] = useState(1);
  const [colours, setColours] = useState(["black", "red", "pink"]);
  const setColourAt = (i, id) => setColours((cs) => cs.map((c, n) => (n === i ? id : c)));
  const [extras, setExtras] = useState([]);
  const toggleExtra = (id) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
  const tier = tierFor(qty);
  const total = addOns.filter((a) => extras.includes(a.id)).reduce((n, a) => n + Number(a.price), tier.price);
  return { qty, setQty, colours, setColourAt, tier, extras, toggleExtra, total };
}

/** Add the selection to the Wix cart, one line per color. */
export function useBuy({ qty, colours, extras, total }) {
  const { addToCart, loading } = useCart();
  const [adding, setAdding] = useState(false);
  const buy = async () => {
    if (loading || adding) return;
    setAdding(true);
    try {
      const counts = new Map();
      colours.slice(0, qty).forEach((id) => {
        const variant = COLOURS.find((c) => c.id === id)?.variantId || (PREVIEW ? id : "");
        counts.set(variant, (counts.get(variant) || 0) + 1);
      });
      for (const [variant, n] of counts) {
        if ((await addToCart(TRIMMER.wixId, variant || undefined, n)) === null) return;
      }
      for (const a of addOns.filter((x) => extras.includes(x.id))) {
        if ((await addToCart(a.wixId, a.variantId || undefined, 1)) === null) return;
      }
      trackAddToCart(qty, total);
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

/** One small extra, added with a tick. Nothing is ticked for the shopper. */
function AddOns({ extras, toggleExtra }) {
  if (!addOns.length) {
    return PREVIEW ? (
      <div className="addon soon"><span className="tag">Placeholder</span><p><strong>Easy add-on</strong><small>A travel case or clips, once cost and shipping are known.</small></p></div>
    ) : null;
  }
  return addOns.map((a) => (
    <label className="addon" key={a.id}>
      <input type="checkbox" checked={extras.includes(a.id)} onChange={() => toggleExtra(a.id)} />
      {a.photo && <img src={a.photo} alt="" />}
      <span><strong>Add {a.name}</strong><small>{a.line}</small></span>
      <strong>+{money(a.price)}</strong>
    </label>
  ));
}

function Tiers({ qty, setQty, name }) {
  const launch = launchOffer();
  const note = { 2: "Keep one, give one", 3: `${money(TIERS.at(-1).price / 3)} each` };
  return (
    <fieldset className="tiers">
      <legend className="sr">How many?</legend>
      {TIERS.map((t) => {
        const save = t.apart - t.price;
        return (
          <label key={t.qty} className={t.qty === qty ? "on" : ""}>
            <input type="radio" name={name} checked={t.qty === qty} onChange={() => setQty(t.qty)} />
            <span className="tier-main">
              <strong>{t.qty === 1 ? "One trimmer" : t.qty === 2 ? "Two trimmers" : "Three trimmers"}</strong>
              <small>{t.qty === 1 ? (launch ? `Launch price until ${launch.until}, then ${money(launch.laterPrice)}` : "With USB cable") : note[t.qty]}</small>
            </span>
            <span className="tier-price">
              <strong>{money(t.price)}</strong>
              {save > 0 && <small><s><span className="sr">Bought one at a time: </span>{money(t.apart)}</s> <em>Save {money(save)}</em></small>}
            </span>
          </label>
        );
      })}
      {PREVIEW && !addOns.length && (
        <div className="soon kit"><span className="tag">Placeholder</span><p><strong>The kit</strong><small>One trimmer plus extras, at a price below buying each.</small></p></div>
      )}
    </fieldset>
  );
}

export default function BuyBox({ pick, name }) {
  const { buy, busy } = useBuy(pick);
  const { qty, colours, setColourAt, total } = pick;
  const launch = launchOffer();
  return (
    <div className="buy">
      {TIERS.length > 1 ? <Tiers {...pick} name={`${name}-qty`} /> : (
        <p className="price"><strong>{money(TRIMMER.price)}</strong>{launch && <span>Launch price until {launch.until}, then {money(launch.laterPrice)}</span>}</p>
      )}
      {COLOURS.length > 1 && Array.from({ length: qty }, (_, i) => (
        <Swatches key={i} name={`${name}-c${i}`} label={qty > 1 ? `Color ${i + 1}` : "Color"} value={colours[i]} onPick={(id) => setColourAt(i, id)} />
      ))}
      <AddOns {...pick} />
      <button type="button" className="btn wide" onClick={buy} disabled={busy}>
        {busy ? "Adding…" : `Add to cart, ${money(total)}`}
      </button>
      <ul className="promise">
        <li><strong>Free shipping.</strong> Order today and it reaches a US address {arrival()}. Express is {DELIVERY.express.price}.</li>
        <li><strong>30 days to change your mind.</strong> We refund you, and you don't post anything back.</li>
      </ul>
    </div>
  );
}
