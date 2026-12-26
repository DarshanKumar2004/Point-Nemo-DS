// Our own first step of checkout: contact and delivery details on one short page, with the address
// checked. Wix then opens at the delivery method and payment, with its own form already filled in.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import Wordmark from "@/components/Wordmark";
import { Lock, Shield } from "@/components/Icons";
import PieceArt from "@/art/PieceArt";
import { LAUNCH, PRODUCT_PATH, PROTECTION, colourByVariant, money, pieceByCartId } from "@/data/trimmer";
import { COUNTRIES, countryBy } from "@/data/regions";
import { amount, cartMoney, isTrimmer, productOf, qtyOf, regular, saved, worth } from "@/lib/cart-lines";
import { checkAddress } from "@/lib/address";
import { warmCheckout } from "@/rest/wix-store-cart";

const EMPTY = { email: "", firstName: "", lastName: "", street: "", unit: "", city: "", region: "", post: "", phone: "", country: "US" };

/** What is already on the cart: details from an earlier visit, or only the country Wix guessed. */
function fromCart(cart) {
  const who = cart?.customerInfo ?? {};
  const to = cart?.deliveryInfo?.address ?? {};
  const country = countryBy(to.country)?.code ?? "US";
  const here = { ...EMPTY, country, email: who.email ?? "", firstName: who.firstName ?? "", lastName: who.lastName ?? "", phone: who.phone ?? "" };
  // Without a street, the state and ZIP are only a guess from the shopper's connection.
  if (!to.addressLine) return here;
  return { ...here, street: to.addressLine, city: to.city ?? "", region: to.subdivision?.split("-")[1] ?? "", post: to.postalCode ?? "" };
}

const tidy = (form) => {
  const f = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim().replace(/\s+/g, " ")]));
  const { dial, regions } = countryBy(f.country);
  const digits = f.phone.replace(/[^\d+]/g, "");
  return { ...f, post: f.post.toUpperCase(), region: regions ? f.region : "", phone: !digits || digits.startsWith("+") ? digits : `+${dial}${digits.replace(dial === "1" ? /^1(?=\d{10}$)/ : /^0/, "")}` };
};

function Field({ label, half, ...rest }) {
  return <label className={half ? "half" : ""}><span>{label}</span><input type="text" {...rest} /></label>;
}

function Items({ cart, lines, summary }) {
  const subtotal = cartMoney(summary?.priceSummary?.subtotal ?? cart?.subtotal, cart);
  const saving = lines.reduce((n, l) => n + worth(l, cart) - amount(l.pricing?.totalPrice), 0);
  return (
    <section className="co-items" aria-label="Your order">
      <ul>
        {lines.map((l) => {
          const piece = pieceByCartId(productOf(l));
          const colour = colourByVariant(piece, l.source?.catalogReference?.options?.variantId);
          const qty = qtyOf(l);
          return (
            <li key={l.id}>
              <span className="co-pic">{piece === PROTECTION ? <Shield /> : piece ? <PieceArt kind={isTrimmer(l) ? "trimmer" : piece.id} colour={colour?.id} /> : null}</span>
              <span>{piece?.name ?? l.name?.original}<small>{[colour?.name, qty > 1 && `${qty} of them`].filter(Boolean).join(", ")}</small></span>
              <span className="co-price">
                {saved(l, cart) > 0 && <s><span className="sr">{isTrimmer(l) ? "Price after launch: " : "By itself: "}</span>{money(regular(l, cart))}</s>}
                {cartMoney(l.pricing?.totalPrice, cart)}
              </span>
            </li>
          );
        })}
      </ul>
      {summary && saving > 0.005 && <p className="sum save"><span>You save on prices after launch</span><span>{money(saving)}</span></p>}
      <p className="sum"><span>Standard shipping</span><span>Free</span></p>
      <p className="sum total"><span>Total before tax</span><span>{subtotal}</span></p>
      {LAUNCH && <p className="fine">Struck-out trimmer prices are what it will cost after launch.</p>}
    </section>
  );
}

export default function Checkout() {
  const { cart, ready, summary, setIsOpen, pay, removeItem, checkingOut, loading, error, clearError } = useCart();
  const lines = cart?.lineItems ?? [];
  const [form, setForm] = useState(null);
  const [checking, setChecking] = useState(false);
  const [doubt, setDoubt] = useState(null);
  const ask = useRef(null);
  const street = useRef(null);
  // Set once the shopper types, so a late cart answer never writes over them.
  const f = form ?? fromCart(cart);
  const country = countryBy(f.country);
  const set = (patch) => setForm((old) => ({ ...(old ?? fromCart(cart)), ...patch }));
  const bind = (name) => ({ name, value: f[name], onChange: (e) => set({ [name]: e.target.value }) });
  const busy = checking || Boolean(checkingOut) || loading;
  const total = cartMoney(summary?.priceSummary?.subtotal ?? cart?.subtotal, cart);
  const cartKey = lines.map((l) => `${l.id}:${l.quantityInfo?.confirmedQuantity}`).join("|");
  // Protection is sold for US addresses only (see PROTECTION).
  const misfit = f.country !== "US" && lines.find((l) => pieceByCartId(productOf(l)) === PROTECTION);
  const gone = lines.some((l) => l.status && l.status !== "IN_STOCK");
  const blocked = gone || Boolean(misfit);

  useEffect(() => { document.title = "Checkout | Point Nemo"; }, []);
  useEffect(() => { if (cartKey) warmCheckout(); }, [cartKey]);
  useEffect(() => { if (doubt) ask.current?.showModal(); }, [doubt]);

  // Looked up as soon as the address is complete, so the button rarely has to wait for it.
  const early = () => {
    const a = tidy(f);
    if (a.street && a.city && (a.region || !country.regions) && new RegExp(`^(${country.pattern})$`).test(a.post)) checkAddress(a);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    clearError();
    const typed = tidy(f);
    setChecking(true);
    const found = await checkAddress(typed);
    setChecking(false);
    const a = { ...typed, region: found.region ?? typed.region };
    if (found.why) setDoubt({ ...found, a });
    else pay(a);
  };
  const shut = () => ask.current?.close();
  const useFix = () => { set(doubt.fix); shut(); pay({ ...doubt.a, ...doubt.fix }); };

  const where = (a) => [a.city, [countryBy(f.country).regions && a.region, a.post].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const button = checking ? "Checking the address…" : checkingOut ? "Opening secure payment…" : <><Lock /> Continue to payment{total && `, ${total}`}</>;

  return (
    <div className="co">
      <header className="co-top">
        <div className="wrap">
          <Wordmark />
          {lines.length > 0 && <button type="button" className="link" onClick={() => setIsOpen(true)}>Edit cart</button>}
        </div>
      </header>
      <main id="main" className="wrap co-in">
        {!lines.length ? (
          <div className="co-empty">
            <h1>{ready ? "Your cart is empty" : "Checkout"}</h1>
            {ready ? <Link to={PRODUCT_PATH} className="btn">See the trimmer</Link> : <p role="status">Getting your cart…</p>}
          </div>
        ) : (
          <>
            <form className="co-form" onSubmit={submit} onBlur={early}>
              <div className="co-head">
                <h1>Where should it go?</h1>
                {typeof window !== "undefined" && window.ApplePaySession && (
                  <button type="button" className="link" disabled={busy} onClick={() => pay()}>Paying with Apple Pay? Skip this</button>
                )}
              </div>
              <label className="full"><span>Country</span>
                <select name="country" autoComplete="country" value={f.country} onChange={(e) => set({ country: e.target.value, region: "" })}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </label>
              <Field label="Email" type="email" required maxLength={254} autoComplete="email" {...bind("email")} />
              <Field half label="First name" required maxLength={50} autoComplete="given-name" {...bind("firstName")} />
              <Field half label="Last name" required maxLength={50} autoComplete="family-name" {...bind("lastName")} />
              <label className="co-street"><span>Street address</span><input ref={street} type="text" required maxLength={100} autoComplete="address-line1" {...bind("street")} /></label>
              <label className="co-unit"><span>Apt <small>optional</small></span><input type="text" maxLength={30} autoComplete="address-line2" {...bind("unit")} /></label>
              <Field half label={country.city} required maxLength={50} autoComplete="address-level2" {...bind("city")} />
              {country.regions && (
                <label className="half"><span>{country.region}</span>
                  <select required autoComplete="address-level1" {...bind("region")}>
                    <option value="" disabled>Choose</option>
                    {country.regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
                  </select>
                </label>
              )}
              <Field half label={country.post} required pattern={country.pattern} title={country.hint} inputMode={country.digits ? "numeric" : "text"} autoComplete="postal-code" {...bind("post")} />
              <label className="grow"><span>Phone <small>optional</small></span><input type="tel" maxLength={25} autoComplete="tel" {...bind("phone")} /></label>
              {error && <p role="alert" className="warn full">{error}</p>}
              {misfit && <p role="alert" className="warn full">Shipping protection is only for US addresses. <button type="button" className="link" disabled={busy} onClick={() => removeItem(misfit.id)}>Take it out</button></p>}
              {gone && <p role="alert" className="warn full">Something in your cart is no longer available. Edit your cart to go on.</p>}
              <button type="submit" className="btn full" disabled={busy || blocked}>{button}</button>
              <p className="fine full">Next you pick your shipping and pay. We check that the address is real first. <Link to="/policies/privacy">Privacy</Link></p>
            </form>
            <Items {...{ cart, lines, summary }} />
          </>
        )}
      </main>
      <dialog className="sure" ref={ask} aria-labelledby="sure-title" onClose={() => setDoubt(null)}>
        {doubt && (
          <>
            <h2 id="sure-title">Are you sure about this address?</h2>
            <p>{doubt.why}</p>
            <address>{doubt.a.street}{doubt.a.unit && `, ${doubt.a.unit}`}<br />{where(doubt.a)}</address>
            {doubt.fix && <button type="button" className="btn wide" onClick={useFix}>Use {where(doubt.fix)}</button>}
            <button type="button" className={`btn wide${doubt.fix ? " btn-line" : ""}`} onClick={() => { shut(); street.current?.focus(); }}>Change it</button>
            <button type="button" className="link" onClick={() => { const { a } = doubt; shut(); pay(a); }}>Yes, it's right. Ship it there</button>
          </>
        )}
      </dialog>
      <CartDrawer />
    </div>
  );
}
