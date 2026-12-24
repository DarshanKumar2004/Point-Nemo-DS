import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackAddToCart } from "@/lib/pixel";
import { COLOURS, DELIVERY, KIT, OFFERS, PREVIEW, TIERS, TRIMMER, addOns, arrival, launchOffer, money, tierFor } from "@/data/trimmer";

/** What the shopper has picked: one, two, three or the kit, a color for each, and any extras. */
export function useSelection() {
  const [choice, setChoice] = useState(1);
  const [colours, setColours] = useState(["black", "red", "pink"]);
  const [ticked, setTicked] = useState([]);
  const kit = choice === "kit";
  const tier = kit ? KIT : tierFor(choice);
  // The kit already holds the clips.
  const extras = kit ? [] : addOns.filter((a) => ticked.includes(a.id));
  return {
    choice,
    setChoice,
    kit,
    tier,
    qty: kit ? 1 : choice,
    colours,
    setColourAt: (i, id) => setColours((cs) => cs.map((c, n) => (n === i ? id : c))),
    extras,
    toggleExtra: (id) => setTicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id])),
    total: extras.reduce((n, a) => n + Number(a.price), tier.price),
  };
}

/** Add the selection to the Wix cart, one line per color. */
export function useBuy({ kit, qty, colours, extras, total }) {
  const { addToCart, loading } = useCart();
  const [adding, setAdding] = useState(false);
  const buy = async () => {
    if (loading || adding) return;
    setAdding(true);
    try {
      const counts = new Map();
      colours.slice(0, qty).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
      const items = [...counts].map(([id, n]) => (kit
        ? [KIT.wixId, KIT.variants[id], n]
        : [TRIMMER.wixId, COLOURS.find((c) => c.id === id)?.variantId, n]));
      extras.forEach((a) => items.push([a.wixId || a.id, a.variantId, 1]));
      for (const [product, variant, n] of items) {
        // null means Wix refused it and the cart is already showing why.
        if ((await addToCart(product, variant || undefined, n)) === null) return;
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

const Unconfirmed = () => (PREVIEW ? <span className="tag">Not confirmed yet</span> : null);

/** Small extras, added with a tick. Nothing is ticked for the shopper. */
function AddOns({ kit, extras, toggleExtra }) {
  if (kit) return null;
  return addOns.map((a) => (
    <label className="addon" key={a.id}>
      <input type="checkbox" checked={extras.includes(a)} onChange={() => toggleExtra(a.id)} />
      {a.photo && <img src={a.photo} alt="" />}
      <span><strong>Add {a.name}</strong><small>{a.line}</small><Unconfirmed /></span>
      <strong>+{money(a.price)}</strong>
    </label>
  ));
}

function Tier({ t, choice, setChoice, name, title, note }) {
  const save = t.apart - t.price;
  return (
    <label className={t.qty === choice ? "on" : ""}>
      <input type="radio" name={name} checked={t.qty === choice} onChange={() => setChoice(t.qty)} />
      <span><strong>{title}</strong><small>{note}</small></span>
      <span className="tier-price">
        <strong>{money(t.price)}</strong>
        {save > 0 && <small><s><span className="sr">Bought one at a time: </span>{money(t.apart)}</s> <em>Save {money(save)}</em></small>}
      </span>
    </label>
  );
}

function Tiers({ choice, setChoice, name }) {
  const launch = launchOffer();
  const note = (t) => {
    if (t.qty === 1) return launch ? `Launch price until ${launch.until}, then ${money(launch.laterPrice)}` : "With USB cable";
    return t.qty === 2 ? "Keep one, give one" : `${money(t.price / t.qty)} each`;
  };
  const shared = { choice, setChoice, name };
  return (
    <fieldset className="tiers">
      <legend className="sr">How many?</legend>
      {TIERS.map((t) => <Tier key={t.qty} {...{ t, ...shared }} title={`${t.qty} trimmer${t.qty > 1 ? "s" : ""}`} note={note(t)} />)}
      {KIT && <Tier t={KIT} {...shared} title="The kit" note={KIT.contents} />}
      {PREVIEW && !KIT && (
        <div className="soon"><span><strong>The kit</strong><small>{OFFERS.kit.contents}</small><span className="tag">Placeholder until shipping is confirmed</span></span></div>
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
      {TIERS.length > 1 || KIT ? <Tiers {...pick} name={`${name}-qty`} /> : (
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
