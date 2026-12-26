// Slide-over cart. Prices and totals always come from the Wix cart, never from our own numbers,
// so what is shown here is what checkout charges. Shipping and tax are settled at checkout.
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { Link } from "react-router-dom";
import { Close, Lock, Shield } from "@/components/Icons";
import TrimmerArt from "@/art/TrimmerArt";
import PieceArt from "@/art/PieceArt";
import { DELIVERY, PROTECTION, SETS, TRIMMER, addOns, cartId, cartVariant, colourByVariant, matching, money, offersProtection, pieceByCartId, piecePrice, roomFor } from "@/data/trimmer";
import { amount, cartMoney, currencyOf, isTrimmer, productOf, qtyOf, regular, saved, worth } from "@/lib/cart-lines";

const optionText = (d) => d.plainText?.original || d.colorInfo?.original;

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
 * One small row with one button. Beside one trimmer it offers the case; beside two or more, whatever
 * is still missing from The Full Ritual. Each piece comes in the color that goes with the trimmer.
 * Nothing is added until the shopper presses the button.
 */
function QuickAdd({ cart, lines, loading, addToCart }) {
  const mine = lines.filter(isTrimmer);
  const count = mine.reduce((n, l) => n + qtyOf(l), 0);
  const full = SETS.at(-1);
  // The prices below are in dollars, so the offer is only made on a cart in dollars.
  if (!count || currencyOf(cart) !== "USD") return null;

  const up = count >= full.trimmers && full.trimmers > 1;
  const pieces = (up ? full.items : addOns.filter((p) => !p.setOnly)).filter((p) => !lines.some((l) => productOf(l) === cartId(p)));
  // Clips or a scrunchie alone aren't offered, since that would be selling them by themselves.
  const lead = pieces.find((p) => !p.setOnly);
  if (!lead) return null;

  const trimmerColour = colourByVariant(TRIMMER, mine[0].source.catalogReference.options?.variantId)?.id;
  const colour = (p) => p.colours.find((c) => c.id === matching(p, trimmerColour));
  const more = pieces.reduce((n, p) => n + piecePrice(p, count), 0);
  const names = pieces.map((p) => (/^\d/.test(p.name) ? p.name : `a ${p.colours.length > 1 ? `${colour(p).name.toLowerCase()} ` : ""}${p.short.toLowerCase()}`));
  const add = () => addToCart(pieces.map((p) => ({ product: cartId(p), variant: cartVariant(colour(p)), quantity: p.units })));
  return (
    <div className="quick">
      <PieceArt kind={lead.id} />
      <p>
        <strong>{up ? `${full.name}, ${money(more)} more` : `${lead.name}, ${money(more)}`}</strong>
        <span>{up ? `Adds ${names.join(", ").replace(/, ([^,]*)$/, " and $1")}` : lead.line}</span>
      </p>
      <button type="button" className="btn btn-line" disabled={loading} onClick={add}>{up ? "Upgrade" : "Add"}</button>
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
  const label = (how, text) => (checkingOut === how ? "Opening checkout…" : loading && !checkingOut ? "Updating…" : text);

  // Sits under the button, or with the lines when two buttons already fill a small phone.
  const terms = (
    <p className="fine cart-terms">
      Free shipping to {DELIVERY.where}. Faster shipping costs extra. That and tax are added at checkout. 30-day money-back guarantee.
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
              <QuickAdd {...{ cart, lines, loading, addToCart: (items) => { setGone(""); return addToCart(items); } }} />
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
                  <button type="button" className="btn btn-line wide" disabled={loading} onClick={() => checkout()}>
                    {label(true, <>Check out without it, {subtotal}</>)}
                  </button>
                </div>
              ) : (
                <button type="button" className="btn wide" disabled={loading || blocked} onClick={() => checkout()}>
                  {checkingOut ? "Opening checkout…" : loading ? "Updating…" : <><Lock /> Check out</>}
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
