// Slide-over cart. Reads everything from useCart(); mutate by lineItem.id (NOT catalogItemId),
// check out via the context (redirect-session URL). Styled with base44 design tokens (shadcn Tailwind classes).
//
// Load-bearing beyond the styling:
// • prices come from the SERVER cart. In Cart V2 each line total is `pricing.totalPrice`, a
//   ConvertedMoney { amount, convertedAmount } with NO formatted string — format it yourself with the
//   cart's currency (see formatCartMoney). Never compute a total in the client: tax, shipping and
//   promotions are resolved server-side. The V2 cart has no `subtotalAfterDiscounts`/`discount` —
//   the after-discount subtotal and the cart-level discount come from the estimate the context keeps
//   in `summary.priceSummary`; the raw cart `subtotal` is the fallback while it's unknown.
// • `quantityInfo.availableQuantity` caps the stepper, so exceeding stock is refused here rather than
//   at checkout.
// • `status` is flagged per line here because checkout() refuses the whole cart when any item isn't
//   IN_STOCK — showing it on the row is what makes that refusal understandable.
import { useEffect, useRef } from "react";
import { Lock, Tag, Plus, ShieldCheck } from "lucide-react";
import { trackAddToCart } from "@/lib/pixel";
import { useCart } from "@/context/CartContext";
import { warmCheckout } from "@/rest/wix-store-cart";
import { storeImage } from "@/lib/storeImage";
import { designForLine } from "@/lib/cartLineDesign";
import { STICKER } from "@/data/stickerPrinter";
import { SITE } from "@/data/site";
import { EXPRESS_PRICE } from "@/lib/delivery";
import Stars from "@/components/reviews/Stars";
import usePublishedReviews from "@/components/reviews/usePublishedReviews";

// The comparison price shown struck through for the printer (similar AI sticker printers' list price).
const lineProductId = (item) => item?.source?.catalogReference?.catalogItemId ?? item?.catalogReference?.catalogItemId;
const compareFor = (item) => (lineProductId(item) === STICKER.wixId ? Number(SITE.compare.price) : null);

// Our own everyday prices. HOLIDAY26 savings are measured against these (never the competitor
// comparison price), so the percentage shown is exactly what the bundle/roll discounts take off.
const LIST_PRICE = {
  [STICKER.wixId]: Number(STICKER.price),
  [STICKER.rolls.wixId]: Number(STICKER.rolls.price),
};

// The struck-through "was" total for a line: $99.99 per printer, $29.99 per refill pack — shown
// only when the line is actually charged less than that.
function wasTotalFor(item) {
  const was = compareFor(item) ?? LIST_PRICE[lineProductId(item)];
  if (!was) return null;
  const q = item.quantityInfo?.confirmedQuantity ?? item.quantity ?? 1;
  const paid = Number(item.pricing?.totalPrice?.amount ?? 0);
  return was * q > paid + 0.005 ? was * q : null;
}

// Cart V2 money is a ConvertedMoney { amount, convertedAmount } with NO formatted string — format it
// with the cart's currency (buyer's display currency when present, else the site currency).
function formatCartMoney(money, cart) {
  const value = money?.convertedAmount ?? money?.amount;
  const currency = cart?.customerInfo?.currencyCode ?? cart?.businessInfo?.currencyCode ?? "USD";
  return value == null ? "" : new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(value));
}

export default function CartDrawer() {
  const { cart, summary, itemCount, isOpen, setIsOpen, removeItem, updateQuantity, checkout, checkingOut, addToCart, loading, error, clearError } = useCart();
  const lineItems = cart?.lineItems ?? [];
  // Totals come from the estimate the context keeps next to the cart (after-discount subtotal, the
  // cart-level discount). While it's unknown, or if it failed, fall back to the cart's raw subtotal.
  // Delivery and tax are NOT in here — they resolve at checkout, and the footer says so.
  const subtotal = formatCartMoney(summary?.priceSummary?.subtotal ?? cart?.subtotal, cart);
  const discountAmount = Number(summary?.priceSummary?.discount?.convertedAmount ?? summary?.priceSummary?.discount?.amount ?? 0);
  const discount = discountAmount > 0 ? formatCartMoney(summary.priceSummary.discount, cart) : "";
  const unavailable = lineItems.filter((li) => li.status && li.status !== "IN_STOCK");
  // Total saved vs the comparison price, from the server's line totals.
  const savingsAmount = lineItems.reduce((sum, li) => {
    const c = compareFor(li);
    const q = li.quantityInfo?.confirmedQuantity ?? li.quantity ?? 1;
    const paidNow = Number(li.pricing?.totalPrice?.convertedAmount ?? li.pricing?.totalPrice?.amount ?? 0);
    return c ? sum + Math.max(0, c * q - paidNow) : sum;
  }, 0);
  const savings = savingsAmount > 0 ? formatCartMoney({ amount: savingsAmount }, cart) : "";

  // HOLIDAY26: what the automatic bundle and refill discounts actually took off our own prices.
  const listTotal = lineItems.reduce((sum, li) => {
    const p = LIST_PRICE[lineProductId(li)];
    const q = li.quantityInfo?.confirmedQuantity ?? li.quantity ?? 1;
    return p ? sum + p * q : sum;
  }, 0);
  const paidTotal = lineItems.reduce((sum, li) => {
    if (!LIST_PRICE[lineProductId(li)]) return sum;
    return sum + Number(li.pricing?.totalPrice?.amount ?? 0);
  }, 0) - discountAmount;
  const holidaySaved = listTotal > 0 ? Math.max(0, listTotal - paidTotal) : 0;
  const holidayPct = holidaySaved >= 0.5 ? Math.round((holidaySaved / listTotal) * 100) : 0;

  // The one HOLIDAY26 line in the footer: everything saved against the prices the product page
  // strikes through ($99.99 per printer, $29.99 per refill pack), so it reads the same for one
  // printer (30%), a bundle, or a printer plus refills, and never shrinks when something is added.
  const wasTotal = lineItems.reduce((sum, li) => {
    const id = lineProductId(li);
    const q = li.quantityInfo?.confirmedQuantity ?? li.quantity ?? 1;
    const was = compareFor(li) ?? LIST_PRICE[id];
    return was ? sum + was * q : sum;
  }, 0);
  const paidForThose = lineItems.reduce((sum, li) => {
    const id = lineProductId(li);
    if (!(compareFor(li) ?? LIST_PRICE[id])) return sum;
    return sum + Number(li.pricing?.totalPrice?.amount ?? 0);
  }, 0) - discountAmount;
  const dealSaved = wasTotal > 0 ? Math.max(0, wasTotal - paidForThose) : 0;
  const dealPct = dealSaved >= 0.5 ? Math.round((dealSaved / wasTotal) * 100) : 0;
  const useCompareDeal = dealPct > 0; // the separate "vs similar printers" box would repeat it

  // Reminder: a printer in the cart without the refill pack.
  const hasPrinter = lineItems.some((li) => lineProductId(li) === STICKER.wixId);
  const hasRolls = lineItems.some((li) => lineProductId(li) === STICKER.rolls.wixId);

  // One printer in the cart: show the HOLIDAY26 bundle offer (the real 2-for-$119.99 rule) as a
  // one-tap upgrade. Upsells run one at a time: the refill offer first, and this second-printer
  // offer only once the refills are in the cart, so the drawer never shows two offers at once.
  const printerLines = lineItems.filter((li) => lineProductId(li) === STICKER.wixId);
  const printerQty = printerLines.reduce((n, li) => n + (li.quantityInfo?.confirmedQuantity ?? 0), 0);
  // The next step up: Sibling Pack from 1 printer, Family Pack from 2, then "one more" with no price
  // stated (the cart line's struck-through and charged totals show it). Pack savings are measured
  // against the $99.99 regular price the product page strikes through.
  const COMPARE = Number(SITE.compare.price);
  const printerPaid = printerLines.reduce((s, li) => s + Number(li.pricing?.totalPrice?.amount ?? 0), 0);
  const nextPack = STICKER.bundles.find((b) => b.qty === printerQty + 1);
  const upgrade = !hasRolls || printerQty < 1 ? null : nextPack
    ? { title: `Upgrade to the ${nextPack.name}`, sub: nextPack.sub, price: Number(nextPack.price), was: COMPARE * nextPack.qty }
    : { title: "Add one more printer", sub: "One for every kid. Your pack discount still applies." };
  const addAnotherPrinter = async () => {
    const first = printerLines[0];
    const res = await updateQuantity(first.id, (first.quantityInfo?.confirmedQuantity ?? 1) + 1);
    if (res !== null) trackAddToCart(1, upgrade?.price ? upgrade.price - printerPaid : undefined);
  };
  const rollsPct = Math.round((1 - Number(STICKER.rolls.addonPrice) / Number(STICKER.rolls.price)) * 100);
  // Refills on their own: offer the printer they go with.
  const starterVariant = STICKER.variants[0];
  const addPrinter = async () => {
    const res = await addToCart(STICKER.wixId, starterVariant.variantId, 1);
    if (res !== null) trackAddToCart(1, Number(STICKER.price));
  };
  const addRolls = async () => {
    const res = await addToCart(STICKER.rolls.wixId, undefined, 1);
    if (res !== null) trackAddToCart(1, Number(STICKER.rolls.addonPrice));
  };

  // The overlay contract, verified in the browser rather than assumed from CSS: Escape closes (the
  // backdrop click is pointer-only), the page behind stops scrolling, focus moves into the panel on
  // open and returns to whatever opened it on close.
  const panelRef = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  return (
    <div onClick={() => setIsOpen(false)} className="fixed inset-0 z-50 bg-black/40 flex justify-end">
      <aside ref={panelRef} tabIndex={-1} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Your cart"
        className="w-[min(420px,100%)] h-full max-h-[100dvh] flex flex-col bg-background text-foreground border-l border-border font-body outline-none">
        <header className="flex justify-between items-center p-4 border-b border-border">
          <strong className="font-display">Your cart{itemCount ? ` (${itemCount})` : ""}</strong>
          <button onClick={() => setIsOpen(false)} aria-label="Close cart"
            className="-mr-2 flex h-11 w-11 items-center justify-center border-none bg-transparent cursor-pointer text-2xl leading-none text-muted-foreground">×</button>
        </header>

        {error && (
          <div role="alert" className="m-4 mb-0 p-3 rounded-sm border border-destructive/40 bg-destructive/10 text-sm">
            <div className="flex items-start gap-2">
              <span className="flex-1">{error}</span>
              <button onClick={clearError} aria-label="Dismiss"
                className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center border-none bg-transparent cursor-pointer text-lg text-muted-foreground leading-none">×</button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          {lineItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-10">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                className="text-muted-foreground/40" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <p className="m-0 text-muted-foreground">Your cart is empty.</p>
              <button onClick={() => setIsOpen(false)}
                className="border border-border bg-card text-foreground rounded-sm py-2 px-4 cursor-pointer text-sm">Continue shopping</button>
            </div>
          ) : lineItems.map((item) => {
            // Wix returns the same product photo for every variant, so the line's design is read
            // from its variantId and that design's own photo shown. The Wix image is only the
            // fallback for a line that isn't one of our designs.
            const design = designForLine(item);
            const image =
              storeImage(design?.images?.[0]?.url) || storeImage(item.attributes?.image?.url);
            const paid = formatCartMoney(item.pricing?.totalPrice, cart);
            // Same Wix money the shopper is charged — never the price in our own data, so the
            // line can't disagree with the checkout.
            const unit = formatCartMoney(item.pricing?.unitPrice, cart);
            const isOut = item.status && item.status !== "IN_STOCK";
            const stock = item.quantityInfo?.availableQuantity;
            const qty = item.quantityInfo?.confirmedQuantity;
            const atStockLimit = Number.isFinite(stock) && qty >= stock;
            return (
              <div key={item.id} className="flex gap-3 py-3 px-0 border-b border-border">
                <div className="w-16 h-16 shrink-0 rounded-sm bg-card overflow-hidden">
                  {image && (
                    <img
                      src={image}
                      alt={design?.images?.[0]?.alt || item.name?.original || ""}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  <span className="font-semibold leading-snug line-clamp-2">{item.name?.original}</span>
                  {design ? (
                    // Wix calls this option "Color" — the shopper picks a design, so name it that.
                    <small className="text-muted-foreground">
                      {design.label || "Design"}: {design.name}
                      {/* Unit price only for a single item: a bundle's per-unit price is rounded and wouldn't add up to the line total */}
                      {unit && qty === 1 ? ` — ${unit}` : ""}
                    </small>
                  ) : (
                    // V2 nests these under `attributes` — a top-level lineItem.descriptionLines no longer exists
                    item.attributes?.descriptionLines?.map((dl, i) => (
                      <small key={i} className="text-muted-foreground">
                        {dl.name?.original}: {dl.plainText?.original || dl.colorInfo?.original}
                      </small>
                    ))
                  )}
                  {isOut ? (
                    <small className="text-destructive">
                      {item.status === "PARTIALLY_IN_STOCK" ? "Not enough stock" : "No longer available"}
                    </small>
                  ) : atStockLimit ? (
                    <small className="text-muted-foreground">Only {stock} left</small>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                    <QtyButton disabled={loading || qty <= 1} label="Decrease quantity"
                      onClick={() => updateQuantity(item.id, qty - 1)}>−</QtyButton>
                    <span className="min-w-5 text-center" aria-label={`Quantity ${qty}`}>{qty}</span>
                    <QtyButton disabled={loading || atStockLimit} label="Increase quantity"
                      onClick={() => updateQuantity(item.id, qty + 1)}>+</QtyButton>
                    <button onClick={() => removeItem(item.id)} disabled={loading}
                      className="ml-auto min-h-11 px-1 border-none bg-transparent cursor-pointer text-muted-foreground text-[13px] underline disabled:opacity-50">Remove</button>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  {wasTotalFor(item) && (
                    <span className="text-[13px] text-muted-foreground line-through">
                      {formatCartMoney({ amount: wasTotalFor(item) }, cart)}
                    </span>
                  )}
                  <span className={`font-semibold ${wasTotalFor(item) ? "text-berry" : ""}`}>{paid}</span>
                </div>
              </div>
            );
          })}

        {lineItems.length > 0 && hasPrinter && !hasRolls && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-gold bg-gold-soft/60 p-3">
            <img src={STICKER.rolls.image} alt="10 sticker refill rolls" className="h-12 w-12 shrink-0 rounded-lg bg-white object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold leading-tight text-ink">Don't run out of stickers</p>
              <p className="mt-0.5 text-[12px] leading-snug text-ink/75">
                Add 10 refill rolls for <strong className="text-berry">${STICKER.rolls.addonPrice}</strong>{" "}
                <span className="line-through">${STICKER.rolls.price}</span> · {rollsPct}% off with your printer
              </p>
            </div>
            <button type="button" onClick={addRolls} disabled={loading}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-berry px-3.5 py-2 text-[12px] font-extrabold uppercase text-white disabled:opacity-60">
              <Plus size={14} strokeWidth={3} /> Add
            </button>
          </div>
        )}

        {lineItems.length > 0 && hasRolls && !hasPrinter && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-berry/70 bg-blush/60 p-3">
            <img src={starterVariant.image} alt="AI Voice Sticker Printer" className="h-12 w-12 shrink-0 rounded-lg bg-white object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold leading-tight text-ink">Add the AI Sticker Printer</p>
              <p className="mt-0.5 text-[12px] leading-snug text-ink/75">
                <strong className="text-berry">${STICKER.price}</strong> <span className="line-through">${SITE.compare.price}</span> · your refills drop to ${STICKER.rolls.addonPrice} with a printer
              </p>
            </div>
            <button type="button" onClick={addPrinter} disabled={loading}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-berry px-3.5 py-2 text-[12px] font-extrabold uppercase text-white disabled:opacity-60">
              <Plus size={14} strokeWidth={3} /> Add
            </button>
          </div>
        )}

        {lineItems.length > 0 && upgrade && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-leaf bg-mint p-3">
            <Tag size={20} strokeWidth={2.4} className="shrink-0 text-leaf" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold leading-tight text-evergreen">{upgrade.title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-evergreen/80">{upgrade.sub}</p>
              {upgrade.price && (
                <p className="mt-0.5 text-[12px] leading-snug text-evergreen/80">
                  <strong className="text-leaf">${upgrade.price.toFixed(2)}</strong>{" "}
                  <span className="line-through">${upgrade.was.toFixed(2)}</span> · save ${(upgrade.was - upgrade.price).toFixed(2)}
                </p>
              )}
            </div>
            <button type="button" onClick={addAnotherPrinter} disabled={loading}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-leaf px-3.5 py-2 text-[12px] font-extrabold uppercase text-white disabled:opacity-60">
              <Plus size={14} strokeWidth={3} /> Add
            </button>
          </div>
        )}

        {lineItems.length > 0 && savings && !useCompareDeal && (
          <div className="mt-3 flex justify-between items-center rounded-lg bg-berry/10 px-3 py-2 text-sm">
            <span className="font-semibold text-berry">You save vs similar AI printers</span>
            <strong className="text-berry">{savings}</strong>
          </div>
        )}

        </div>

        {lineItems.length > 0 && (
          // Kept short on purpose: on small phones (and inside the Facebook/Instagram in-app browser)
          // everything outside the scroll area must fit, or the checkout button gets pushed off-screen.
          <footer className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-border flex flex-col gap-2 bg-background shadow-[0_-6px_16px_-10px_rgba(0,0,0,0.25)]">
            {/* Checkout sits first in the footer so it's the highest, most visible thing in the fixed area. */}
            <CartRating />
            {/* Hovering or focusing the button mints the checkout URL ahead of the tap. */}
            <button disabled={loading || unavailable.length > 0} onClick={checkout}
              onPointerEnter={() => warmCheckout()} onFocus={() => warmCheckout()}
              className="w-full inline-flex items-center justify-center gap-2 p-3.5 bg-berry text-white border-none rounded-full text-[15px] font-extrabold uppercase tracking-wide cursor-pointer shadow-[0_4px_0_0_#9E1B2A] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-70">
              {checkingOut ? "Opening secure checkout…" : loading ? "Updating…" : unavailable.length > 0 ? "Remove unavailable items to continue" : (<><Lock size={15} strokeWidth={2} /> Secure Checkout · {subtotal}</>)}
            </button>
            {dealPct > 0 ? (
              <div className="flex justify-between items-baseline text-[13px]">
                <span className="flex items-center gap-1.5 font-bold text-leaf"><Tag size={14} strokeWidth={2.4} /> HOLIDAY26 savings · {dealPct}% off</span>
                <span className="font-bold text-leaf">−{formatCartMoney({ amount: dealSaved }, cart)}</span>
              </div>
            ) : discount ? (
              <div className="flex justify-between items-baseline text-[13px]">
                <span className="text-muted-foreground">Discount</span>
                <span>−{discount}</span>
              </div>
            ) : null}
            {dealPct > 0 && (
              // The bundle and refill prices apply on their own at Wix checkout. Say so without mentioning a
              // promo code box, which sends shoppers off to hunt for coupons before paying.
              <p className="m-0 -mt-1 text-[11.5px] font-semibold text-leaf/90">Discount applied automatically.</p>
            )}
            {subtotal && (
              <div className="flex justify-between items-baseline">
                <span className="font-semibold">Subtotal</span>
                <strong className="text-[18px]">{subtotal}</strong>
              </div>
            )}
            <p className="m-0 text-[12px] leading-snug text-muted-foreground">
              <strong className="text-leaf">Free shipping</strong> (as quick as 8 days). Optional Express ({EXPRESS_PRICE}, where available) in as quick as 5 days. No surprise fees: you see the final total, with tax, before you pay.
            </p>
            <p className="m-0 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-muted-foreground">
              <ShieldCheck size={13} strokeWidth={2} className="text-leaf" />
              30-day money-back guarantee · PayPal · Venmo · Card
            </p>
          </footer>
        )}
      </aside>
    </div>
  );
}

// Genuine published reviews only (same source as the product page buy box). Renders nothing until
// there is at least one, so the cart never shows a made-up rating.
function CartRating() {
  const { count, average } = usePublishedReviews(STICKER.id, { limit: 1000 });
  if (!count) return null;
  return (
    <p className="m-0 flex items-center justify-center gap-1.5 text-[12px] text-muted-foreground"
      aria-label={`Rated ${average.toFixed(1)} out of 5 from ${count} reviews`}>
      <Stars value={average} size={13} />
      <strong className="text-foreground">{average.toFixed(1)}</strong>
      <span>({count.toLocaleString()} reviews)</span>
    </p>
  );
}

function QtyButton({ children, onClick, disabled, label }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label}
      className="w-11 h-11 shrink-0 cursor-pointer leading-none bg-card text-foreground border border-border rounded-sm disabled:opacity-40 disabled:cursor-not-allowed">{children}</button>
  );
}
