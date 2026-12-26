// Slide-over cart. Prices and totals always come from the Wix cart, never from our own numbers,
// so what is shown here is what checkout charges. Shipping and tax are settled at checkout.
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { warmCheckout } from "@/rest/wix-store-cart";
import { Link } from "react-router-dom";
import { Close, Lock, Shield } from "@/components/Icons";
import TrimmerArt from "@/art/TrimmerArt";
import PieceArt from "@/art/PieceArt";
import Swatches from "@/components/Swatches";
import { COLOURS, DELIVERY, PROTECTION, REGULAR, SETS, TRIMMER, cartId, cartVariant, colourByVariant, matching, money, offersProtection, pieceByCartId, piecePrice, roomFor, trimmersPrice } from "@/data/trimmer";

const currencyOf = (cart) => cart?.customerInfo?.currencyCode ?? cart?.businessInfo?.currencyCode ?? "USD";
function cartMoney(m, cart) {
  const value = m?.convertedAmount ?? m?.amount;
  return value == null ? "" : new Intl.NumberFormat("en-US", { style: "currency", currency: currencyOf(cart) }).format(Number(value));
}

const optionText = (d) => d.plainText?.original || d.colorInfo?.original;
const amount = (m) => Number(m?.convertedAmount ?? m?.amount ?? 0);
/** How many of a piece a line is. Four clips are one. */
const qtyOf = (l) => (l.quantityInfo?.confirmedQuantity ?? 0) / (pieceByCartId(productOf(l))?.units ?? 1);
const productOf = (l) => l.source?.catalogReference?.catalogItemId;
const isTrimmer = (l) => productOf(l) === TRIMMER.wixId;

/** How many of a piece, or of "trimmer", some lines hold. `planned` is { line id: quantity } about to change. */
const countIn = (lines, planned = {}) => (id) => lines
  .filter((l) => (id === "trimmer" ? isTrimmer(l) : !isTrimmer(l) && pieceByCartId(productOf(l))?.id === id))
  .reduce((n, l) => n + (planned[l.id] ?? qtyOf(l)), 0);

/** Lines holding more of a piece than the rest of the cart allows, each with the `room` it has. */
function excess(lines, planned = {}) {
  const count = countIn(lines, planned);
  const used = {};
  return lines.flatMap((line) => {
    const p = isTrimmer(line) ? null : pieceByCartId(productOf(line));
    const qty = planned[line.id] ?? qtyOf(line);
    if (!p || !qty) return [];
    const room = Math.max(0, roomFor(p, count) - (used[p.id] ?? 0));
    used[p.id] = (used[p.id] ?? 0) + Math.min(room, qty);
    return qty > room ? [{ line, room }] : [];
  });
}

// What a line costs one at a time at the regular price. Only for carts in dollars, since those are
// the only prices we know ourselves.
const regular = (l, cart) => {
  const piece = pieceByCartId(productOf(l));
  if (!piece || currencyOf(cart) !== "USD") return amount(l.pricing?.totalPrice);
  return (isTrimmer(l) ? REGULAR : Number(piece.price)) * qtyOf(l);
};
// What a line counts for in "you save": nothing for a piece we only sell inside a set.
const worth = (l, cart) => (currencyOf(cart) === "USD" && pieceByCartId(productOf(l))?.setOnly ? 0 : Math.max(regular(l, cart), amount(l.pricing?.totalPrice)));
const saved = (l, cart) => Math.max(0, Math.round((regular(l, cart) - amount(l.pricing?.totalPrice)) * 100) / 100);

function Line({ item, cart, inSet, loading, updateQuantity, removeItem }) {
  const piece = pieceByCartId(productOf(item));
  const colour = colourByVariant(piece, item.source?.catalogReference?.options?.variantId);
  const qty = qtyOf(item);
  const stock = item.quantityInfo?.availableQuantity;
  const full = Number.isFinite(stock) && qty >= stock;
  const out = item.status && item.status !== "IN_STOCK";
  const picture = item.attributes?.image?.url;
  return (
    <li className="line">
      <div className="line-pic">
        {isTrimmer(item) ? <TrimmerArt colour={colour?.id} /> : piece === PROTECTION ? <Shield /> : piece ? <PieceArt kind={piece.id} colour={colour?.id} /> : picture ? <img src={picture} alt="" /> : null}
      </div>
      <div className="line-main">
        <p className="line-name">{piece?.name ?? item.name?.original}</p>
        {colour ? <p className="fine">{colour.name}</p> : item.attributes?.descriptionLines?.map((d) => (
          <p className="fine" key={d.name?.original}>{d.name?.original}: {optionText(d)}</p>
        ))}
        {out && <p className="warn">No longer available. Remove it to check out.</p>}
        {inSet && <p className="fine">Part of {inSet.name}</p>}
        <div className="qty">
          {/* A piece that only comes in a set has no buttons of its own: it follows the set. */}
          {piece?.setOnly || piece?.max ? qty > 1 && <span aria-label={`Quantity ${qty}`}>{qty}</span> : (
            <>
              <button type="button" aria-label="Take one away" disabled={loading || qty <= 1} onClick={() => updateQuantity(item, qty - 1)}>−</button>
              <span aria-label={`Quantity ${qty}`}>{qty}</span>
              <button type="button" aria-label="Add one more" disabled={loading || full} onClick={() => updateQuantity(item, qty + 1)}>+</button>
            </>
          )}
          <button type="button" className="link" disabled={loading} onClick={() => removeItem(item)}>Remove</button>
        </div>
      </div>
      <p className="line-price">
        {cartMoney(item.pricing?.totalPrice, cart)}
        {saved(item, cart) > 0 && <s><span className="sr">{isTrimmer(item) ? "Price after launch: " : "By itself: "}</span>{money(regular(item, cart))}</s>}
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
  // With one trimmer the next set is always The Duo. A set that lacks only clips or a scrunchie isn't
  // offered, since that would be selling those by themselves.
  const next = SETS.find((s) => s.trimmers > 1 && lacking(s).some((p) => !p.setOnly));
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
  const add = () => addToCart(pieces.map((p) => ({ product: cartId(p), variant: cartVariant(p.colours.find((c) => c.id === colour(p))), quantity: p.units ?? 1 })));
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
  const { cart, summary, itemCount, isOpen, setIsOpen, addToCart, removeItem, updateQuantity, checkout, checkoutWith, checkingOut, loading, error, clearError } = useCart();
  const panel = useRef(null);
  const [gone, setGone] = useState("");
  const lines = cart?.lineItems ?? [];
  const over = excess(lines);
  const stray = over.length > 0;
  const blocked = stray || lines.some((l) => l.status && l.status !== "IN_STOCK");
  // The largest whole set in the cart, to name it.
  const inSet = SETS.findLast((s) => s.trimmers > 1 && countIn(lines)("trimmer") >= s.trimmers && s.items.every((p) => countIn(lines)(p.id) >= 1));
  // The case needs a trimmer, and the clips and scrunchie need the rest of their set. Whatever no longer
  // has that leaves first, then the line itself changes. A quantity of 0 removes it.
  const change = async (item, qty) => {
    setGone("");
    const extras = excess(lines, { [item.id]: qty }).filter((x) => x.line.id !== item.id);
    for (const { line, room } of extras) if ((await (room ? updateQuantity(line.id, room * pieceByCartId(productOf(line)).units) : removeItem(line.id))) === null) return;
    if ((await (qty ? updateQuantity(item.id, qty) : removeItem(item.id))) === null || !extras.length) return;
    const names = extras.map((x) => pieceByCartId(productOf(x.line)).short.toLowerCase());
    const list = [...new Set(names)].join(", ").replace(/, ([^,]*)$/, " and $1");
    setGone(isTrimmer(item) && !qty && !lines.some((l) => isTrimmer(l) && l.id !== item.id)
      ? "We took the rest out too. It only comes with a trimmer."
      : `We took the ${list} out too. ${list === "scrunchie" ? "It only comes" : "They only come"} as part of a set.`);
  };
  // Every line at its regular price, less what that line really costs.
  const saving = summary ? lines.reduce((n, l) => n + worth(l, cart) - amount(l.pricing?.totalPrice), 0) : 0;
  const subtotal = cartMoney(summary?.priceSummary?.subtotal ?? cart?.subtotal, cart);

  const total = summary?.priceSummary?.subtotal ?? cart?.subtotal;
  // Its price is in dollars, so it is only offered on a cart in dollars. Once it's in, it is a line like any other.
  const offer = !blocked && offersProtection() && currencyOf(cart) === "USD" && lines.some(isTrimmer) && !lines.some((l) => productOf(l) === cartId(PROTECTION));
  const label = (how, text) => (checkingOut === how ? "Opening secure checkout…" : loading && !checkingOut ? "Updating…" : text);

  // Sits under the button, or with the lines when two buttons already fill a small phone.
  const terms = (
    <p className="fine cart-terms">
      Free shipping to {DELIVERY.where}, about {DELIVERY.standard.total} in the US. Faster shipping costs extra. That and tax are added at checkout. 30-day money-back guarantee.
    </p>
  );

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
      setGone("");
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
        {gone && !loading && <p role="status" className="drawer-error">{gone}</p>}
        {stray && !loading && <p role="status" className="warn drawer-error">{over.every((x) => pieceByCartId(productOf(x.line)).setOnly) ? "The clips and scrunchie only come as part of a set. Remove the extra ones to check out." : "Add-ons only come with a trimmer. Add one to check out."}</p>}
        {lines.length === 0 ? (
          <div className="empty">
            <p>Nothing in here yet.</p>
            <button type="button" className="btn btn-line" onClick={() => setIsOpen(false)}>Back to the trimmer</button>
          </div>
        ) : (
          <>
            <div className="lines">
              {inSet && <p className="cart-set"><strong>{inSet.name}</strong><span>{inSet.line}</span></p>}
              <ul>
                {lines.map((item) => <Line key={item.id} {...{ item, cart, loading, updateQuantity: change, removeItem: (l) => change(l, 0), inSet: inSet?.items.includes(pieceByCartId(productOf(item))) ? inSet : null }} />)}
              </ul>
              <StepUp {...{ cart, lines, loading, addToCart: (items) => { setGone(""); return addToCart(items); } }} />
              {offer && terms}
            </div>
            <footer>
              {saving > 0.005 && <p className="sum save"><span>You save on prices after launch</span><span>{money(saving)}</span></p>}
              <p className="sum total"><span>Subtotal</span><span>{subtotal}</span></p>
              {offer ? (
                <div className="protect">
                  <p>
                    <Shield />
                    <span>
                      <strong>Shipping protection, {money(PROTECTION.price)}. Optional.</strong>
                      Stolen after delivery? We send a new one. Lost or damaged parcels are covered free either way. <Link to="/policies/shipping#protection" onClick={() => setIsOpen(false)}>What it covers</Link>
                    </span>
                  </p>
                  <button type="button" className="btn wide" disabled={loading} onClick={() => checkoutWith({ product: cartId(PROTECTION) })}>
                    {label("with", <><Lock /> Check out with protection, {money(amount(total) + Number(PROTECTION.price))}</>)}
                  </button>
                  <button type="button" className="btn btn-line wide" disabled={loading} onClick={() => checkout()} onPointerEnter={() => warmCheckout()} onFocus={() => warmCheckout()}>
                    {label(true, <>Check out without it, {subtotal}</>)}
                  </button>
                </div>
              ) : (
                <button type="button" className="btn wide" disabled={loading || blocked} onClick={() => checkout()} onPointerEnter={() => warmCheckout()} onFocus={() => warmCheckout()}>
                  {checkingOut ? "Opening secure checkout…" : loading ? "Updating…" : <><Lock /> Check out</>}
                </button>
              )}
              {!offer && terms}
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
