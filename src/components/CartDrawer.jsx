// Slide-over cart. Prices and totals always come from the Wix cart, never from our own numbers,
// so what is shown here is what checkout charges. Shipping and tax are settled at checkout.
import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";
import { warmCheckout } from "@/rest/wix-store-cart";
import { Close, Lock } from "@/components/Icons";
import TrimmerArt from "@/art/TrimmerArt";
import { DELIVERY, KIT, PREVIEW, TRIMMER, money, tierFor } from "@/data/trimmer";

function cartMoney(m, cart) {
  const value = m?.convertedAmount ?? m?.amount;
  const currency = cart?.customerInfo?.currencyCode ?? cart?.businessInfo?.currencyCode ?? "USD";
  return value == null ? "" : new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(value));
}

const optionText = (d) => d.plainText?.original || d.colorInfo?.original;

// What this line would cost one trimmer at a time, and what the bundle price takes off it. Only for
// carts in dollars, since that is the only price we know ourselves.
const amount = (m) => Number(m?.convertedAmount ?? m?.amount ?? 0);
const apart = (item) => Number(TRIMMER.price) * (item.quantityInfo?.confirmedQuantity ?? 0);
const saved = (item) => Math.max(0, Math.round((apart(item) - amount(item.pricing?.totalPrice)) * 100) / 100);

function Line({ item, cart, loading, updateQuantity, removeItem }) {
  const ref = item.source?.catalogReference;
  const mine = ref?.catalogItemId === TRIMMER.wixId;
  const variant = ref?.options?.variantId;
  const kit = KIT && ref?.catalogItemId === (KIT.wixId || "kit");
  const colour = TRIMMER.colours.find((c) => variant && [c.variantId, KIT?.variants[c.id], PREVIEW && c.id].includes(variant));
  const qty = item.quantityInfo?.confirmedQuantity ?? 1;
  const stock = item.quantityInfo?.availableQuantity;
  const full = Number.isFinite(stock) && qty >= stock;
  const out = item.status && item.status !== "IN_STOCK";
  const picture = item.attributes?.image?.url;
  return (
    <li className="line">
      <div className="line-pic">
        {mine || kit ? <TrimmerArt colour={colour?.id} /> : picture ? <img src={picture} alt="" /> : null}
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
          <button type="button" className="link" disabled={loading} onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      </div>
      <p className="line-price">
        {cartMoney(item.pricing?.totalPrice, cart)}
        {mine && saved(item) > 0 && <s><span className="sr">Bought one at a time: </span>{money(apart(item))}</s>}
      </p>
    </li>
  );
}

/** One more trimmer at the bundle price. Shown only when Wix has the discount for it. */
function OneMore({ lines, loading, updateQuantity }) {
  const mine = lines.filter((l) => l.source?.catalogReference?.catalogItemId === TRIMMER.wixId);
  const count = mine.reduce((n, l) => n + (l.quantityInfo?.confirmedQuantity ?? 0), 0);
  const now = tierFor(count);
  const next = tierFor(count + 1);
  if (!now || !next) return null;
  const add = next.price - now.price;
  return (
    <div className="onemore">
      <p><strong>Add one for someone else, {money(add)}</strong><span>Instead of {money(TRIMMER.price)}. The price drops by itself.</span></p>
      <button type="button" className="btn btn-line" disabled={loading} onClick={() => updateQuantity(mine[0].id, (mine[0].quantityInfo?.confirmedQuantity ?? 1) + 1)}>Add</button>
    </div>
  );
}

export default function CartDrawer() {
  const { cart, summary, itemCount, isOpen, setIsOpen, removeItem, updateQuantity, checkout, checkingOut, loading, error, clearError } = useCart();
  const panel = useRef(null);
  const lines = cart?.lineItems ?? [];
  const blocked = lines.some((l) => l.status && l.status !== "IN_STOCK");
  // Everything at its one-at-a-time price, less what the cart really comes to.
  const full = lines.reduce((n, l) => n + (saved(l) > 0 && l.source?.catalogReference?.catalogItemId === TRIMMER.wixId ? apart(l) : amount(l.pricing?.totalPrice)), 0);
  const saving = summary ? full - amount(summary.priceSummary?.subtotal) : 0;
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
        {lines.length === 0 ? (
          <div className="empty">
            <p>Nothing in here yet.</p>
            <button type="button" className="btn btn-line" onClick={() => setIsOpen(false)}>Back to the trimmer</button>
          </div>
        ) : (
          <>
            <ul className="lines">
              {lines.map((item) => <Line key={item.id} {...{ item, cart, loading, updateQuantity, removeItem }} />)}
            </ul>
            <OneMore {...{ lines, loading, updateQuantity }} />
            <footer>
              {saving > 0.005 && <p className="sum save"><span>You save</span><span>{money(saving)}</span></p>}
              <p className="sum total"><span>Subtotal</span><span>{subtotal}</span></p>
              <button type="button" className="btn wide" disabled={loading || blocked} onClick={checkout} onPointerEnter={() => warmCheckout()} onFocus={() => warmCheckout()}>
                {checkingOut ? "Opening secure checkout…" : loading ? "Updating…" : <><Lock /> Check out</>}
              </button>
              <p className="fine">
                Free standard shipping, {DELIVERY.standard.total} to US addresses. You choose shipping and see tax before you pay. 30-day money-back guarantee.
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
