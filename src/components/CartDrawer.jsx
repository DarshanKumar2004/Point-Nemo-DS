// Slide-over cart. Prices and totals always come from the Wix cart, never from our own numbers,
// so what is shown here is what checkout charges. Shipping and tax are settled at checkout.
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { warmCheckout } from "@/rest/wix-store-cart";
import { Close, Lock } from "@/components/Icons";
import TrimmerArt from "@/art/TrimmerArt";
import PieceArt from "@/art/PieceArt";
import Swatches from "@/components/Swatches";
import { COLOURS, DELIVERY, REGULAR, SETS, TRIMMER, cartId, cartVariant, colourByVariant, matching, money, pieceByCartId, piecePrice, trimmersPrice } from "@/data/trimmer";

const currencyOf = (cart) => cart?.customerInfo?.currencyCode ?? cart?.businessInfo?.currencyCode ?? "USD";
function cartMoney(m, cart) {
  const value = m?.convertedAmount ?? m?.amount;
  return value == null ? "" : new Intl.NumberFormat("en-US", { style: "currency", currency: currencyOf(cart) }).format(Number(value));
}

const optionText = (d) => d.plainText?.original || d.colorInfo?.original;
const amount = (m) => Number(m?.convertedAmount ?? m?.amount ?? 0);
const qtyOf = (l) => l.quantityInfo?.confirmedQuantity ?? 0;
const productOf = (l) => l.source?.catalogReference?.catalogItemId;
const isTrimmer = (l) => productOf(l) === TRIMMER.wixId;
const isAddOn = (l) => !isTrimmer(l) && Boolean(pieceByCartId(productOf(l)));

// What a line costs one at a time at the regular price. Only for carts in dollars, since those are
// the only prices we know ourselves.
const regular = (l, cart) => {
  const piece = pieceByCartId(productOf(l));
  if (!piece || currencyOf(cart) !== "USD") return amount(l.pricing?.totalPrice);
  return (isTrimmer(l) ? REGULAR : Number(piece.price)) * qtyOf(l);
};
const saved = (l, cart) => Math.max(0, Math.round((regular(l, cart) - amount(l.pricing?.totalPrice)) * 100) / 100);

function Line({ item, cart, loading, updateQuantity, removeItem }) {
  const piece = pieceByCartId(productOf(item));
  const colour = colourByVariant(piece, item.source?.catalogReference?.options?.variantId);
  const qty = item.quantityInfo?.confirmedQuantity ?? 1;
  const stock = item.quantityInfo?.availableQuantity;
  const full = Number.isFinite(stock) && qty >= stock;
  const out = item.status && item.status !== "IN_STOCK";
  const picture = item.attributes?.image?.url;
  return (
    <li className="line">
      <div className="line-pic">
        {isTrimmer(item) ? <TrimmerArt colour={colour?.id} /> : piece ? <PieceArt kind={piece.id} colour={colour?.id} /> : picture ? <img src={picture} alt="" /> : null}
      </div>
      <div className="line-main">
        <p className="line-name">{item.name?.original}</p>
        {colour ? <p className="fine">{colour.name}</p> : item.attributes?.descriptionLines?.map((d) => (
          <p className="fine" key={d.name?.original}>{d.name?.original}: {optionText(d)}</p>
        ))}
        {out && <p className="warn">No longer available. Remove it to check out.</p>}
        <div className="qty">
          <button type="button" aria-label="Take one away" disabled={loading || qty <= 1} onClick={() => updateQuantity(item.id, qty - 1)}>−</button>
          <span aria-label={`Quantity ${qty}`}>{qty}</span>
          <button type="button" aria-label="Add one more" disabled={loading || full} onClick={() => updateQuantity(item.id, qty + 1)}>+</button>
          <button type="button" className="link" disabled={loading} onClick={() => removeItem(item)}>Remove</button>
        </div>
      </div>
      <p className="line-price">
        {cartMoney(item.pricing?.totalPrice, cart)}
        {saved(item, cart) > 0 && <s><span className="sr">Regular price: </span>{money(regular(item, cart))}</s>}
      </p>
    </li>
  );
}

/**
 * The next set up from what is in the cart: whatever it still lacks for The Duo, then for The Full
 * Ritual. Each piece comes in a color that goes with the trimmer in the cart, and the shopper can
 * change it here. Nothing is added until they press the button, and "No thanks" puts the offer away
 * for this visit.
 */
function StepUp({ cart, lines, loading, addToCart }) {
  const [declined, setDeclined] = useState([]);
  const [own, setOwn] = useState({});
  const mine = lines.filter(isTrimmer);
  const count = mine.reduce((n, l) => n + qtyOf(l), 0);
  // The prices below are in dollars, so the offer is only made on a cart in dollars.
  if (!count || currencyOf(cart) !== "USD") return null;

  const trimmerColour = colourByVariant(TRIMMER, mine[0].source.catalogReference.options?.variantId)?.id ?? COLOURS[0]?.id;
  const lacking = (set) => [
    ...(count < set.trimmers ? [{ ...TRIMMER, id: "second", label: "Trimmer 2", colours: COLOURS, first: trimmerColour }] : []),
    ...set.items.filter((p) => !lines.some((l) => productOf(l) === cartId(p))).map((p) => ({ ...p, label: p.short, first: matching(p, trimmerColour) })),
  ];
  // An add-on alone isn't a step up: with one trimmer the next set is always The Duo.
  const next = SETS.find((s) => s.trimmers > 1 && lacking(s).length > 0);
  if (!next || declined.includes(next.id)) return null;

  const pieces = lacking(next);
  // The second trimmer can also lower a piece that is already in the cart.
  const then = Math.max(count, next.trimmers);
  const more = trimmersPrice(then) - trimmersPrice(count)
    + pieces.reduce((n, p) => n + (p.id === "second" ? 0 : piecePrice(p, then)), 0)
    + lines.reduce((n, l) => {
      const p = isTrimmer(l) ? null : pieceByCartId(productOf(l));
      return p ? n + qtyOf(l) * (piecePrice(p, then) - piecePrice(p, count)) : n;
    }, 0);
  const names = pieces.map((p) => (p.id === "second" ? "a second trimmer" : /^\d/.test(p.name) ? p.name : `a ${p.name.toLowerCase()}`));
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  const colour = (p) => own[p.id] ?? p.first;
  const add = () => addToCart(pieces.map((p) => ({ product: cartId(p), variant: cartVariant(p.colours.find((c) => c.id === colour(p))) })));
  return (
    <div className="stepup">
      <p><strong>Make it {next.name} for {money(more)} more</strong><span>Adds {list}.</span></p>
      <ul className="stepup-pics" aria-hidden="true">
        {pieces.map((p) => <li key={p.id}><PieceArt kind={p.id === "second" ? "trimmer" : p.id} colour={colour(p)} /></li>)}
      </ul>
      {pieces.filter((p) => p.colours.length > 1).map((p) => (
        <Swatches key={p.id} name={`up-${p.id}`} label={p.label} options={p.colours} value={colour(p)} onPick={(id) => setOwn((o) => ({ ...o, [p.id]: id }))} />
      ))}
      <div className="stepup-go">
        <button type="button" className="btn btn-line" disabled={loading} onClick={add}>{pieces.length > 1 ? "Add them" : "Add it"}</button>
        <button type="button" className="link" onClick={() => setDeclined((d) => [...d, next.id])}>No thanks</button>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { cart, summary, itemCount, isOpen, setIsOpen, addToCart, removeItem, updateQuantity, checkout, checkingOut, loading, error, clearError } = useCart();
  const panel = useRef(null);
  const [gone, setGone] = useState("");
  const lines = cart?.lineItems ?? [];
  const stray = lines.some(isAddOn) && !lines.some(isTrimmer);
  const blocked = stray || lines.some((l) => l.status && l.status !== "IN_STOCK");
  // Add-ons are only sold with a trimmer, so they leave with the last one.
  const remove = async (item) => {
    setGone("");
    const last = isTrimmer(item) && !lines.some((l) => isTrimmer(l) && l.id !== item.id);
    const extras = last ? lines.filter(isAddOn) : [];
    for (const l of extras) if ((await removeItem(l.id)) === null) return;
    if ((await removeItem(item.id)) !== null && extras.length) setGone("We took the add-ons out too. They only come with a trimmer.");
  };
  // Everything at its regular price, less what the cart really comes to.
  const saving = summary ? lines.reduce((n, l) => n + Math.max(regular(l, cart), amount(l.pricing?.totalPrice)), 0) - amount(summary.priceSummary?.subtotal) : 0;
  const subtotal = cartMoney(summary?.priceSummary?.subtotal ?? cart?.subtotal, cart);

  // Escape closes it, the page behind stays put, and focus goes in and comes back.
  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
      if (e.key !== "Tab") return;
      const items = [...panel.current.querySelectorAll("button:not(:disabled), a[href]")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = before;
      opener?.focus?.();
    };
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;
  return (
    <div className="veil" onClick={() => setIsOpen(false)}>
      <aside ref={panel} tabIndex={-1} className="drawer" role="dialog" aria-modal="true" aria-label="Your cart" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>Your cart{itemCount ? ` (${itemCount})` : ""}</h2>
          <button type="button" className="icon-btn" aria-label="Close cart" onClick={() => setIsOpen(false)}><Close /></button>
        </header>
        {error && <p role="alert" className="warn drawer-error">{error} <button type="button" className="link" onClick={clearError}>Dismiss</button></p>}
        {gone && !lines.some(isTrimmer) && <p role="status" className="drawer-error">{gone}</p>}
        {stray && !loading && <p role="status" className="warn drawer-error">Add-ons only come with a trimmer. Add one to check out.</p>}
        {lines.length === 0 ? (
          <div className="empty">
            <p>Nothing in here yet.</p>
            <button type="button" className="btn btn-line" onClick={() => setIsOpen(false)}>Back to the trimmer</button>
          </div>
        ) : (
          <>
            <div className="lines">
              <ul>
                {lines.map((item) => <Line key={item.id} {...{ item, cart, loading, updateQuantity, removeItem: remove }} />)}
              </ul>
              <StepUp {...{ cart, lines, loading, addToCart }} />
            </div>
            <footer>
              {saving > 0.005 && <p className="sum save"><span>You save on regular prices</span><span>{money(saving)}</span></p>}
              <p className="sum total"><span>Subtotal</span><span>{subtotal}</span></p>
              <button type="button" className="btn wide" disabled={loading || blocked} onClick={checkout} onPointerEnter={() => warmCheckout()} onFocus={() => warmCheckout()}>
                {checkingOut ? "Opening secure checkout…" : loading ? "Updating…" : <><Lock /> Check out</>}
              </button>
              <p className="fine">
                Free shipping, {DELIVERY.standard.total} to US addresses. Faster shipping costs extra. That and tax are added at checkout. 30-day money-back guarantee.
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
