import { useEffect, useRef, useState } from "react";
import { Check, Clock, Gift, Lock, RotateCcw, Truck, Loader2, Sparkles, MessageCircle, Languages, Pencil, Lightbulb, Mic } from "lucide-react";
import { Image } from "@/components/ui/image";
import Reveal from "@/components/Reveal";
import BuyLink from "@/components/sticker/BuyLink";
import Stars from "@/components/reviews/Stars";
import { STICKER } from "@/data/stickerPrinter";
import { SITE } from "@/data/site";
import { formatPrice } from "@/data/pricing";
import { deliveryWindow, christmasStatus, EXPRESS_PRICE } from "@/lib/delivery";
import { Snow, Confetti, Wave, StickerShape } from "@/components/holiday/Festive";
import { isHoliday } from "@/data/holiday";

/* The playful accent colours, cycled through cards so a row never reads as one flat block. */
const POPS = ["#F0B429", "#2BB673", "#2D8CFF", "#FF7AA8", "#FF8A3D", "#D62839"];
/** Holiday: every light band becomes snowy evergreen (styles in index.css, .xmas-band). */
const band = (light, extra = "") => `${extra} ${isHoliday() ? "xmas-band" : light}`.trim();

const ICON_BG = ["bg-berry", "bg-leaf", "bg-sky-deep", "bg-tangerine", "bg-bubble", "bg-evergreen"];

const PRICE = formatPrice(STICKER.price);

/* ---------- small pieces ---------- */

/**
 * The demo video, muted and looping, that only downloads and plays once it scrolls into view.
 * (autoPlay made every visitor download the ~1 MB clip on page load, even if they never reached it.)
 */
function InViewVideo({ src, poster, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.play?.().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play?.().catch(() => {});
        else el.pause?.();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} className={className} muted loop playsInline controls preload="none" />;
}

/**
 * Live countdown to the real Christmas order-by date (end of the cutoff day, from the
 * best-case Express shipping time in lib/delivery). Hidden once it passes.
 */
export function OrderCountdown({ className = "", dark = false }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const xmas = christmasStatus(now);
  const end = new Date(xmas.cutoff);
  end.setHours(23, 59, 59, 999);
  const ms = end - now;
  if (!xmas.inTime || ms <= 0) return null;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor(ms % 86400000 / 3600000);
  const m = Math.floor(ms % 3600000 / 60000);
  const sec = Math.floor(ms % 60000 / 1000);
  const unit = (v, l, idx) =>
  <span className="flex flex-col items-center">
      <span className={`min-w-[2.6ch] rounded-xl px-2 py-1.5 text-center font-heading text-[22px] font-extrabold leading-none tabular-nums shadow-[0_3px_0_0_rgba(0,0,0,0.2)] ${dark ? "bg-white/15 text-white" : idx % 2 ? "bg-leaf text-white" : "bg-berry text-white"}`}>
        {String(v).padStart(2, "0")}
      </span>
      <span className={`mt-1 text-[9.5px] font-bold uppercase tracking-[0.12em] ${dark ? "text-white/70" : "text-muted-foreground"}`}>{l}</span>
    </span>;

  return (
    <div className={`rounded-2xl ${dark ? "border border-white/20" : "border-2 border-ink/90 bg-white shadow-[4px_4px_0_0_#F0B429]"} px-4 py-3.5 ${className}`}>
      <p className={`flex items-center gap-1.5 text-[13.5px] font-extrabold ${dark ? "text-white" : "text-ink"}`}>
        {isHoliday() ? <Gift size={16} strokeWidth={2.4} className="text-berry" /> : <Clock size={15} strokeWidth={2.2} className="text-berry" />}
        Order by {xmas.cutoffLabel} with Express for Christmas delivery
      </p>
      <div className="mt-2.5 flex items-start gap-2">
        {unit(d, "days", 0)}
        {unit(h, "hrs", 1)}
        {unit(m, "min", 2)}
        {unit(sec, "sec", 3)}
      </div>
    </div>);

}

/** The honest delivery line: a real date window, and the real Christmas cutoff. */
export function DeliveryNote({ className = "" }) {
  const win = deliveryWindow();
  const fast = deliveryWindow(new Date(), true);
  const xmas = christmasStatus();
  return (
    <div className={`rounded-2xl border-2 border-gold/60 bg-lemon px-4 py-3 ${className}`}>
      <p className="flex items-start gap-2 text-[13px] leading-snug text-evergreen">
        <Truck size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-berry" />
        <span>
          Free tracked shipping in as quick as 8 days, est. <strong>{win.label}</strong>. Or Express ({EXPRESS_PRICE}) in as quick as 5 days, est. <strong>{fast.label}</strong>.
        </span>
      </p>
      <p className="mt-1.5 flex items-start gap-2 text-[13px] leading-snug text-evergreen">
        <Gift size={16} strokeWidth={1.6} className="mt-0.5 shrink-0 text-berry" />
        {xmas.inTime ?
        <span>
            Order by <strong>{xmas.cutoffLabel}</strong> with Express for delivery before Christmas.
          </span> :

        <span>Orders placed now are expected to arrive after Christmas.</span>
        }
      </p>
    </div>);

}

export function ColourPicker({ value, onChange }) {
  return (
    <div>
      <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
        Colour: <span className="text-evergreen">{value.name}</span>
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
        {STICKER.variants.map((v) => {
          const selected = v.variantId === value.variantId;
          return (
            <button
              key={v.variantId}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={v.name}
              onClick={() => onChange(v)}
              className={`h-11 w-11 rounded-full border transition-shadow ${
              selected ? "border-evergreen ring-2 ring-evergreen ring-offset-2" : "border-line"}`
              }
              style={{ backgroundColor: v.swatch }} />);


        })}
      </div>
    </div>);

}

const PROMISES = [
{ icon: Truck, text: "Free tracked shipping" },
{ icon: RotateCcw, text: "30-day money-back guarantee" },
{ icon: Lock, text: "Secure Checkout: card, Apple Pay, Google Pay" }];


export function Promises({ className = "" }) {
  return (
    <ul className={`space-y-2 ${className}`}>
      {PROMISES.map(({ icon: Icon, text }, i) =>
      <li key={text} className="flex items-center gap-2.5 text-[12.5px] font-medium text-ink/75">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ICON_BG[i + 1]}`}>
            <Icon size={12} strokeWidth={2.4} className="text-white" />
          </span>
          {text}
        </li>
      )}
    </ul>);

}

/* ---------- bundle picker (1x / 2x / 3x + roll add-on) ---------- */

const money = (n) => formatPrice(Number(n).toFixed(2));

/**
 * Bundle cards in the style shoppers know from the category leaders. Printer strike-throughs are
 * the labelled comparison (similar AI sticker printers at SITE.compare.price each); the rolls'
 * strike-through is their own standalone price.
 */
export function BundlePicker({ buy }) {
  const { qty, setQty, colours, setColourAt, withRolls, setWithRolls } = buy;
  const compare = Number(SITE.compare.price);
  const rollsSave = Number(STICKER.rolls.price) - Number(STICKER.rolls.addonPrice);
  return (
    <div className="mt-4 space-y-2 border-t border-line pt-4">
      {STICKER.bundles.map((b) => {
        const selected = b.qty === qty;
        const full = compare * b.qty;
        const save = full - Number(b.price);
        return (
          <div
            key={b.qty}
            className={`overflow-hidden rounded-xl border-2 bg-white transition-colors ${
            selected ? "border-berry" : "border-line"}`
            }>
            
            <button
              type="button"
              onClick={() => setQty(b.qty)}
              aria-pressed={selected}
              className="flex w-full items-start justify-between gap-3 p-3 text-left">
              
              <span className="flex items-start gap-3">
                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  selected ? "border-berry" : "border-line"}`
                  }>
                  
                  {selected && <span className="h-2.5 w-2.5 rounded-full bg-berry" />}
                </span>
                <span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-[17px] leading-tight text-evergreen">
                      {b.name}
                    </span>
                    {b.tag &&
                    <span className="rounded-full bg-evergreen px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                        {b.tag}
                      </span>
                    }
                    {save > 0 &&
                    <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-evergreen">
                        Save {money(save)}
                      </span>
                    }
                  </span>
                  <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{b.sub}</span>
                  <span className="mt-0.5 block text-[12.5px] font-semibold text-evergreen">
                    {b.qty === 1 ? "+ Free shipping" : `${money(Number(b.price) / b.qty)} each · + Free shipping`}
                  </span>
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-heading text-[22px] leading-none text-berry">{formatPrice(b.price)}</span>
                {save > 0 &&
                <span className="mt-0.5 block text-[13px] font-semibold text-muted-foreground line-through">{money(full)}</span>
                }
                {/* One photo per printer in the bundle, so 1 / 2 / 3 reads at a glance */}
                <span className="relative mt-2 flex justify-end pr-1" aria-hidden>
                  {Array.from({ length: b.qty }, (_, k) =>
                  <img
                    key={k}
                    src={colours[k].image}
                    alt=""
                    className={`h-9 w-9 rounded-lg border-2 border-white object-cover shadow-[0_4px_10px_-2px_rgba(0,0,0,0.35)] ${k ? "-ml-4" : ""}`}
                    style={{ transform: `rotate(${(k - (b.qty - 1) / 2) * 9}deg)`, zIndex: k }} />

                  )}
                  <span className="absolute -right-1.5 -top-2 z-10 flex h-6 min-w-6 items-center justify-center rounded-full bg-evergreen px-1.5 text-[11px] font-extrabold text-white ring-2 ring-white">
                    {b.qty}×
                  </span>
                </span>
              </span>
            </button>

            {selected &&
            <div className="space-y-1.5 px-3 pb-3">
                {Array.from({ length: b.qty }, (_, slot) =>
              <div key={slot} className="flex flex-wrap items-center gap-2.5">
                    <img src={colours[slot].image} alt="" className="h-8 w-8 rounded-md object-cover" />
                    <span className="min-w-[96px] text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                      {b.qty > 1 ? `Printer ${slot + 1}` : "Colour"}: <span className="text-evergreen">{colours[slot].name}</span>
                    </span>
                    <span className="flex gap-2" role="radiogroup" aria-label={`Colour for printer ${slot + 1}`}>
                      {STICKER.variants.map((v) => {
                    const on = v.variantId === colours[slot].variantId;
                    return (
                      <button
                        key={v.variantId}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={v.name}
                        onClick={() => setColourAt(slot, v)}
                        className={`h-11 w-11 rounded-md border ${
                        on ? "border-evergreen ring-2 ring-evergreen ring-offset-1" : "border-line"}`
                        }
                        style={{ backgroundColor: v.swatch }} />);


                  })}
                    </span>
                  </div>
              )}
              </div>
            }

            {selected &&
            <div className="flex items-center justify-between gap-3 bg-berry px-3 py-2 text-white">
                <span className="flex items-center gap-2 text-[14px] font-bold">
                  <Check size={16} strokeWidth={3} /> + {3 * b.qty}x Paper Rolls &amp; colour pens
                </span>
                <span className="flex items-center gap-2 text-[13px]">
                  <span className="line-through opacity-75">{money(Number(STICKER.inBoxRollsValue) * b.qty)}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold uppercase text-berry">Free</span>
                </span>
              </div>
            }
          </div>);

      })}

      <p className="-mt-1 text-[11.5px] text-muted-foreground">
        Crossed-out prices = {SITE.compare.label.charAt(0).toLowerCase() + SITE.compare.label.slice(1)} at {formatPrice(SITE.compare.price)} each.
      </p>

      <label
        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 p-3 ${
        withRolls ? "border-gold bg-gold/30" : "border-gold/60 bg-gold/15"}`
        }>
        
        <span className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={withRolls}
            onChange={(e) => setWithRolls(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-[#0E3B2E]" />
          
          <img src={STICKER.rolls.image} alt="" className="h-10 w-10 rounded-md bg-white object-cover" />
          <span>
            <span className="block font-heading text-[16px] leading-tight text-evergreen">{STICKER.rolls.name}</span>
            <span className="block text-[12.5px] font-semibold text-evergreen">Save {money(rollsSave)}!</span>
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-heading text-[22px] leading-none text-evergreen">{formatPrice(STICKER.rolls.addonPrice)}</span>
          <span className="mt-1 block text-[13px] text-muted-foreground line-through">{formatPrice(STICKER.rolls.price)}</span>
        </span>
      </label>
    </div>);

}

/* ---------- product page buy panel ---------- */

export function PrinterBuyPanel({ buy, reviewCount = 0, reviewAverage = 0, topReview = null }) {
  const { busy, added, add, total } = buy;
  const compare = Number(SITE.compare.price);
  const price = Number(STICKER.price);
  return (
    <div id="buy" className="min-w-0 scroll-mt-28">
      <p className="eyebrow hidden sm:block">{SITE.hero.eyebrow}</p>
      <h1 className="text-[25px] leading-[1.08] text-evergreen sm:mt-3 sm:text-[40px]">{STICKER.name}</h1>
      {reviewCount > 0 &&
      <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-[13.5px] font-semibold text-ink" aria-label={`Rated ${reviewAverage.toFixed(1)} out of 5 from ${reviewCount} reviews`}>
          <Stars value={reviewAverage} size={16} />
          <span>{reviewAverage.toFixed(1)}</span>
          <span className="text-ink/55 underline underline-offset-4">({reviewCount.toLocaleString()} reviews)</span>
        </a>
      }
      {topReview &&
      <p className="mt-1.5 text-[13px] leading-snug text-ink/75">
          <span aria-hidden>“</span>{String(topReview.body).trim()}<span aria-hidden>”</span>
          <span className="whitespace-nowrap font-semibold text-ink/60"> — {topReview.reviewer_name}</span>
        </p>
      }
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="font-heading text-[28px] font-extrabold leading-none text-berry">{PRICE}</span>
        {compare > price &&
        <>
            <span className="text-[16px] font-semibold text-muted-foreground line-through">{money(compare)}</span>
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-evergreen">
              Save {Math.round((1 - price / compare) * 100)}%
            </span>
          </>
        }
        <span className="text-[12.5px] font-bold text-success">Free shipping</span>
      </p>
      <p className="mt-3 max-w-[54ch] text-[14px] leading-relaxed text-muted-foreground">
        Press the button, say anything, and it prints as a sticker to colour in. No ink, no mess.
      </p>
      <SkillChips className="mt-3 hidden sm:flex" />

      <BundlePicker buy={buy} />

      <OrderCountdown className="mt-5" />

      <button type="button" onClick={add} disabled={busy} className="btn-berry mt-4 w-full py-4 text-[13px]">
        {busy && <Loader2 size={15} className="animate-spin" />}
        {busy ? "Adding…" : added ? "Added — view cart" : `Add to cart — ${money(total)}`}
      </button>

      <DeliveryNote className="mt-4" />
      <Promises className="mt-4" />
      <p className="mt-4 text-[12.5px] italic text-muted-foreground">{SITE.giftTip}</p>
    </div>);

}

/* ---------- home page sections ---------- */

const HERO_PROMPTS = [
"\u201cA dinosaur eating pizza!\u201d",
"\u201cA cat wearing a crown!\u201d",
"\u201cA bunny with a balloon!\u201d",
"\u201cA rocket going to the moon!\u201d"];


const HERO_SKILLS = [
{
  icon: MessageCircle,
  title: "Builds vocabulary",
  body: "To get the sticker they want, they have to describe it in their own words."
},
{
  icon: Pencil,
  title: "Builds fine motor skills",
  body: "Every print is an outline to colour in with the pens in the box."
}];


/** Photo that tilts gently toward the pointer on desktop (no effect on touch). */
function TiltPhoto({ src, alt }) {
  const [t, setT] = useState({ x: 0, y: 0 });
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setT({ x: ((e.clientY - r.top) / r.height - 0.5) * -6, y: ((e.clientX - r.left) / r.width - 0.5) * 6 });
  };
  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setT({ x: 0, y: 0 })}
      className="tilt-card overflow-hidden rounded-[28px] border-[5px] border-white bg-sand shadow-[0_30px_60px_-24px_rgba(18,66,52,0.55)]"
      style={{ transform: `perspective(900px) rotateX(${t.x}deg) rotateY(${t.y}deg)` }}>
      
      <div className="aspect-square -m-[6px]">
        <Image src={src} alt={alt} originWidth={1000} originHeight={1000} fittingType="fill" className="h-full w-full object-cover" loading="eager" fetchPriority="high" />
      </div>
    </div>);

}

export function HomeHero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % HERO_PROMPTS.length), 2800);
    return () => clearInterval(id);
  }, []);
  return (
    <section className={band("bg-[linear-gradient(165deg,#FFF4C7_0%,#FFE5EC_48%,#DCEEFF_100%)]", "relative overflow-hidden no-wave")}>
      <Snow count={40} />
      <div aria-hidden className="hero-blob left-[-9rem] top-[-7rem] h-80 w-80 bg-gold/45" />
      <div aria-hidden className="hero-blob bottom-[-9rem] right-[-7rem] h-96 w-96 bg-bubble/30 [animation-delay:-5s]" />
      <div aria-hidden className="hero-blob left-[40%] top-[30%] h-72 w-72 bg-leaf/20 [animation-delay:-9s]" />
      <Confetti
        items={[
        { shape: "star", color: "#F0B429", size: 34, rot: -12, pos: { left: "3%", top: "46%" } },
        { shape: "tree", color: "#2BB673", size: 38, rot: 8, pos: { right: "4%", top: "7%" } },
        { shape: "heart", color: "#FF7AA8", size: 28, rot: 14, pos: { left: "46%", top: "5%" } },
        { shape: "ornament", color: "#D62839", size: 34, rot: -8, pos: { right: "6%", bottom: "8%" } },
        { shape: "gift", color: "#2D8CFF", size: 36, rot: 10, pos: { left: "44%", bottom: "4%" } },
        { shape: "snow", color: "#2D8CFF", size: 22, rot: 0, pos: { left: "2%", top: "6%" } }]
        } />
      <div className="shell relative pb-9 pt-5 sm:py-12 lg:py-16">
        {/* Phones: headline first, then the photo, then the rest, so the first screen of an ad click
            says what this is. Desktop keeps text left, photo right. */}
        <div className="grid items-center gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:grid-rows-[auto_auto] lg:gap-x-14 lg:gap-y-0">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="tag-tilt inline-flex items-center gap-2 rounded-full bg-berry px-4 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_4px_0_0_#8f1622]">
              <Gift size={14} strokeWidth={2.6} />
              {isHoliday() ? "The Christmas gift that teaches" : "The gift that teaches"}
            </p>
            <h1 className="mt-4 text-[32px] leading-[1.04] text-ink sm:mt-5 sm:text-[54px] lg:text-[62px]">
              Fun they love. <span className="scribble text-evergreen">Skills you love.</span>
            </h1>
            {/* No price on the landing page (owner's rule, Nov 2026): prices live on the product page only. */}
            <p className="mt-3 text-[13px] font-bold text-success lg:hidden">Free shipping · 3 rolls + pens included</p>
          </div>
          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="relative mx-auto max-w-[560px]">
              <TiltPhoto src={STICKER.heroImage.url} alt={STICKER.heroImage.alt} />
              <div
                key={i}
                className="prompt-bubble absolute left-3 top-3 flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-[13.5px] font-bold text-ink shadow-xl sm:-left-5 sm:top-6 sm:text-[15px]">
                
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-berry text-white">
                  <Mic size={14} strokeWidth={2.5} />
                </span>
                {HERO_PROMPTS[i]}
              </div>
              <div className="float-badge absolute -bottom-5 right-3 rounded-2xl border-2 border-white bg-evergreen px-4 py-3 text-white shadow-xl sm:-right-4">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-gold">No ink, ever</p>
                <p className="text-[13px] font-semibold">Paper + pens included</p>
              </div>
            </div>
          </div>
          <div className="min-w-0 pt-2 lg:col-start-1 lg:row-start-2 lg:self-start lg:pt-0">
            <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ink/75">
              Your child presses one button and asks for anything. Saying it builds their words, and colouring it in
              builds their hands. No screen to scroll, no ink, no mess.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {HERO_SKILLS.map(({ icon: Icon, title, body }, i) =>
              <div key={title} className="sticker-card p-4" style={{ "--pop": POPS[i + 1] }}>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${ICON_BG[i * 2]}`}>
                    <Icon size={18} strokeWidth={2.2} className="text-white" />
                  </span>
                  <p className="mt-3 text-[16px] font-bold text-ink">{title}</p>
                  <p className="mt-1 text-[13.5px] leading-snug text-ink/70">{body}</p>
                </div>
              )}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <BuyLink className="btn-berry px-10 py-[18px] text-[16px]">Get yours now</BuyLink>
              <a href="#how-it-works" className="btn-outline">
                See how it works
              </a>
            </div>
            <OrderCountdown className="mt-6 max-w-[54ch]" />
            <DeliveryNote className="mt-3 max-w-[54ch]" />
            <Promises className="mt-4" />
          </div>
        </div>
      </div>
    </section>);

}

/** The quick-trust row under the hero: the four things a parent checks before scrolling on. */
const TRUST = [
{ icon: Truck, title: "Free tracked shipping", sub: "On every order" },
{ icon: RotateCcw, title: "30-day guarantee", sub: "Full refund, no fuss" },
{ icon: Lock, title: "Secure checkout", sub: "Card, Apple & Google Pay" },
{ icon: Gift, title: "Gift-ready box", sub: "Paper + pens included" }];


export function TrustStrip() {
  return (
    <section className={band("bg-white", "border-y-2 border-ink/90 no-wave")}>
      <Snow count={10} />
      <ul className="shell grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:py-7 lg:grid-cols-4">
        {TRUST.map(({ icon: Icon, title, sub }, i) =>
        <li key={title} className="flex items-center gap-3">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${ICON_BG[[1, 2, 3, 0][i]]} shadow-[0_3px_0_0_rgba(0,0,0,0.18)] ${i % 2 ? "rotate-3" : "-rotate-3"}`}>
              <Icon size={20} strokeWidth={2.3} className="text-white" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13.5px] font-extrabold leading-tight text-ink">{title}</span>
              <span className="block text-[12px] leading-snug text-ink/60">{sub}</span>
            </span>
          </li>
        )}
      </ul>
    </section>);

}

export function PainSection() {
  const { pains } = SITE;
  return (
    <section className={band("bg-blush")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">{pains.eyebrow}</p>
          <h2 className="mt-3 max-w-[24ch] text-[27px] leading-[1.12] text-evergreen sm:text-[40px]">
            {pains.heading}
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {pains.items.map((item, i) =>
          <Reveal key={item.title} delay={i * 60}>
              <div className="sticker-card h-full p-6" style={{ "--pop": POPS[i % POPS.length] }}>
                <span className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full font-heading text-[14px] font-extrabold text-white ${ICON_BG[i % ICON_BG.length]}`}>{i + 1}</span>
                <h3 className="text-[19px] leading-snug text-evergreen">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>);

}

const STEP_IMAGES = [2, 1, 0];

export function HowItWorksVisual() {
  return (
    <section id="how-it-works" className={band("bg-cream", "scroll-mt-28")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 max-w-[26ch] text-[27px] leading-[1.12] text-evergreen sm:text-[40px]">
            Three steps. No drawing skills needed.
          </h2>
        </Reveal>
        {SITE.video.url &&
        <Reveal>
            <div className="mx-auto mt-10 max-w-md overflow-hidden rounded-lg border border-line bg-sand">
              <InViewVideo
              src={SITE.video.url}
              poster={SITE.video.poster}
              className="aspect-square w-full object-cover" />
            
            </div>
          </Reveal>
        }
        <ol className="mt-10 grid gap-8 sm:grid-cols-3">
          {STICKER.steps.map((step, i) => {
            const img = STICKER.images[STEP_IMAGES[i]];
            return (
              <Reveal key={step.title} delay={i * 80}>
                <li>
                  <div className="sticker-card overflow-hidden !rounded-[26px]" style={{ "--pop": POPS[[5, 1, 2][i]] }}>
                    <div className="aspect-square">
                      <Image src={img.url} alt={img.alt} fittingType="fill" className="h-full w-full object-cover" />
                    </div>
                  </div>
                  <span className={`relative z-10 -mt-6 ml-5 flex h-12 w-12 items-center justify-center rounded-full border-4 border-cream font-heading text-[18px] font-extrabold text-white ${["bg-berry", "bg-leaf", "bg-sky-deep"][i]}`}>{i + 1}</span>
                  <h3 className="mt-3 text-[19px] leading-snug text-evergreen">{step.title}</h3>
                  <p className="mt-2 max-w-[38ch] text-[13.5px] leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              </Reveal>);

          })}
        </ol>
      </div>
    </section>);

}

export function WhySection() {
  const { why } = SITE;
  return (
    <section className={band("bg-lemon")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">{why.eyebrow}</p>
          <h2 className="mt-3 max-w-[24ch] text-[27px] leading-[1.12] text-evergreen sm:text-[40px]">{why.heading}</h2>
        </Reveal>
        <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {why.items.map((item, i) =>
          <Reveal key={item.title} delay={i % 3 * 60}>
              <div className="flex items-start gap-3.5">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ICON_BG[i % ICON_BG.length]} ${i % 2 ? "rotate-6" : "-rotate-6"}`}>
                  <Sparkles size={17} strokeWidth={2.2} className="text-white" />
                </span>
                <div>
                  <h3 className="text-[17px] leading-snug text-evergreen">{item.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </div>
            </Reveal>
          )}
        </div>
        <Reveal delay={120}>
          <div className="mt-10">
            <BuyLink>Get yours now</BuyLink>
          </div>
        </Reveal>
      </div>
    </section>);

}

export function ColourStrip() {
  return (
    <section className={band("bg-cream")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">Four colours</p>
          <h2 className="mt-3 text-[27px] leading-[1.12] text-evergreen sm:text-[40px]">Pick their favourite.</h2>
        </Reveal>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STICKER.variants.map((v, i) =>
          <Reveal key={v.variantId} delay={i * 60}>
              <BuyLink className="group block">
                <div className="sticker-card overflow-hidden" style={{ "--pop": POPS[i % POPS.length] }}>
                  <div className="aspect-square">
                    <Image src={v.image} alt={`The ${v.name.toLowerCase()} printer`} fittingType="fill" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                </div>
                <p className="mt-3 flex items-center gap-2 text-[14px] font-bold text-evergreen">
                  <span className="h-4 w-4 rounded-full border-2 border-ink/80" style={{ backgroundColor: v.swatch }} />
                  {v.name}
                </p>
              </BuyLink>
            </Reveal>
          )}
        </div>
      </div>
    </section>);

}

export function AnchorBand() {
  return (
    <section className="relative bg-berry">
      <Wave fill="#D62839" />
      <Snow />
      <div className="shell relative py-14 sm:py-20">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <StickerShape shape="star" color="#F0B429" size={40} className="mx-auto" />
            <h2 className="mt-4 text-[28px] leading-tight text-white sm:text-[40px]">{SITE.anchor.heading}</h2>
            <p className="mx-auto mt-4 max-w-[54ch] text-[15px] leading-relaxed text-white/85">{SITE.anchor.body}</p>
            <BuyLink className="btn-snow mt-7">Get yours now</BuyLink>
          </div>
        </Reveal>
      </div>
    </section>);

}

export function InTheBox() {
  return (
    <section className={band("bg-leaf-soft")}>
      <Snow />
      <div className="shell grid items-center gap-9 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="sticker-card overflow-hidden !rounded-[28px]" style={{ "--pop": "#2BB673" }}>
            <div className="aspect-square">
              <Image src={STICKER.colourImage.url} alt={STICKER.colourImage.alt} fittingType="fill" className="h-full w-full object-cover" />
            </div>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <p className="eyebrow">Gift-ready</p>
          <h2 className="mt-3 text-[27px] leading-[1.12] text-evergreen sm:text-[40px]">Everything they need is in the box.</h2>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {STICKER.inTheBox.map((item) =>
            <li key={item} className="flex items-start gap-2.5 text-[14px] font-medium text-evergreen">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-leaf">
                  <Check size={12} strokeWidth={3.2} className="text-white" />
                </span>
                {item}
              </li>
            )}
          </ul>
          <p className="mt-6 text-[13.5px] italic text-muted-foreground">{SITE.giftTip}</p>
        </Reveal>
      </div>
    </section>);

}

export function ChristmasTimeline() {
  const xmas = christmasStatus();
  const steps = [
  { label: xmas.inTime ? `Order by ${xmas.cutoffLabel}` : "Order today", body: "Choose Express at checkout." },
  { label: "Shipped right away", body: "We email the tracking link." },
  { label: "Express in as quick as 5 days", body: "Hide it until the big day." },
  { label: "Christmas morning", body: "Unwrap, switch on, start talking." }];

  return (
    <section className={band("relative bg-evergreen", "text-white")}>
      <Snow />
      <div className="shell relative py-16 sm:py-24">
        <Reveal>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold">Christmas delivery</p>
          <h2 className="mt-3 max-w-[24ch] text-[28px] leading-[1.12] text-white sm:text-[42px]">
            {xmas.inTime ? "There's still time to get it under the tree." : "Shipping times this close to Christmas"}
          </h2>
        </Reveal>
        <ol className="relative mt-12 grid gap-8 sm:grid-cols-4 sm:gap-6">
          <span aria-hidden className="absolute left-[22px] top-2 hidden h-px w-[calc(100%-44px)] border-t-2 border-dashed border-gold/60 sm:block" />
          {steps.map((s, i) =>
          <Reveal key={s.label} delay={i * 70}>
              <li className="relative flex gap-4 sm:block">
                <span className="relative z-10 -mt-3 flex h-12 w-12 shrink-0 items-center justify-center">
                  <StickerShape shape={i === 3 ? "gift" : "ornament"} color={["#D62839", "#F0B429", "#2D8CFF", "#2BB673"][i]} size={48} />
                </span>
                <span className="block">
                  <h3 className="text-[18px] leading-snug text-white sm:mt-3">{s.label}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/75">{s.body}</p>
                </span>
              </li>
            </Reveal>
          )}
        </ol>
        <OrderCountdown dark className="mt-10 inline-block" />
        <p className="mt-6 text-[12px] text-white/55">
          Dates are estimates based on best-case Express carrier times.
        </p>
      </div>
    </section>);

}

export function GuaranteeBand() {
  return (
    <section className={band("bg-sky")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <div className="sticker-card mx-auto max-w-2xl px-6 py-10 text-center sm:px-12" style={{ "--pop": "#2D8CFF" }}>
            <span className="tag-tilt mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-deep shadow-[0_4px_0_0_rgba(0,0,0,0.2)]">
              <RotateCcw size={28} strokeWidth={2.4} className="text-white" />
            </span>
            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.16em] text-[#1667C9]">Our guarantee</p>
            <h2 className="mt-3 text-[27px] leading-tight text-evergreen sm:text-[38px]">{SITE.guarantee.heading}</h2>
            <p className="mx-auto mt-4 max-w-[54ch] text-[14.5px] leading-relaxed text-ink/70">{SITE.guarantee.body}</p>
          </div>
        </Reveal>
      </div>
    </section>);

}

export function FinalCta() {
  return (
    <section className="relative bg-berry">
      <Wave fill="#D62839" />
      <Snow count={40} />
      <div className="shell relative py-16 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <div className="flex justify-center gap-3">
              <StickerShape shape="gift" color="#2BB673" size={44} className="-rotate-12" />
              <StickerShape shape="star" color="#F0B429" size={44} />
              <StickerShape shape="heart" color="#FF7AA8" size={44} className="rotate-12" />
            </div>
            <h2 className="mt-5 text-[34px] leading-tight text-white sm:text-[48px]">{SITE.finalCta.heading}</h2>
            <p className="mx-auto mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-white/85">{SITE.finalCta.body}</p>
            <BuyLink className="btn-snow mt-8 px-10 py-[18px] text-[16px]">Get yours now</BuyLink>
          </div>
        </Reveal>
      </div>
    </section>);

}

/* ---------- conversion sections matching the ad angles ---------- */

/** Ad 3: tablet vs printer. Names the worry, shows the swap. */
export function CompareSection() {
  const left = ["Scrolling", "The same screen as always", "Gone the moment it's off", "Zoned out", "Bedtime battles"];
  const right = ["Creating", "Their own ideas, printed", "Stickers to keep and colour", "Talking and imagining", "Proud to show you"];
  return (
    <section className={band("bg-cream")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow text-center">Which one will they remember?</p>
          <h2 className="mx-auto mt-3 max-w-[22ch] text-center text-[30px] leading-[1.08] text-ink sm:text-[44px]">
            Another tablet hour, or something they <span className="text-berry">made</span>?
          </h2>
        </Reveal>
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl bg-[#ECE8E2] p-7">
              <p className="text-[18px] font-bold text-muted-foreground">Another tablet hour</p>
              <ul className="mt-5 space-y-3.5">
                {left.map((t) =>
                <li key={t} className="flex items-center gap-3 text-[15px] font-medium text-muted-foreground">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D9D2C9] text-[13px] font-bold">✕</span>
                    {t}
                  </li>
                )}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="relative h-full rounded-2xl border-2 border-ink/90 bg-evergreen p-7 text-white shadow-[6px_6px_0_0_#F0B429]">
              <span className="tag-tilt absolute -top-4 right-5 rounded-full bg-gold px-3.5 py-1 text-[11.5px] font-extrabold uppercase tracking-wide text-evergreen shadow-[0_3px_0_0_rgba(0,0,0,0.2)]">Kids pick this</span>
              <p className="text-[18px] font-bold">The AI Sticker Printer</p>
              <ul className="mt-5 space-y-3.5">
                {right.map((t) =>
                <li key={t} className="flex items-center gap-3 text-[15px] font-semibold">
                    <Check size={20} strokeWidth={3} className="shrink-0 text-gold" />
                    {t}
                  </li>
                )}
              </ul>
            </div>
          </Reveal>
        </div>
        <div className="mt-10 text-center">
          <BuyLink>Give them this</BuyLink>
        </div>
      </div>
    </section>);

}

/** Ad 4: novelty that lasts. Six styles from one sentence. */
export function StylesSection() {
  return (
    <section className={band("relative bg-evergreen", "text-white")}>
      <Snow count={24} />
      <div className="shell relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold">Never the same twice</p>
          <h2 className="mt-3 text-[32px] leading-[1.06] sm:text-[48px]">
            One sentence. <span className="text-gold">Six art styles.</span>
          </h2>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-white/80">
            "A kitten wearing a crown" can come out as a stick figure, line art, a sketch, anime, a cartoon or an ink-wash
            painting. That's why it doesn't end up in the toy box by New Year's.
          </p>
          <div className="mt-8">
            <BuyLink>Get yours now</BuyLink>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <div className="rotate-1 overflow-hidden rounded-[26px] border-[5px] border-white bg-white shadow-[8px_8px_0_0_#F0B429]">
            <Image src="https://media.base44.com/images/public/6aef4d3a8178059aef2d61ac/6de74cbf8_printer-styles.jpg" originWidth={1000} originHeight={1000} alt="Six art styles: stick figure, line art, sketch, anime, cartoon and ink-wash painting" fittingType="fill" className="h-full w-full object-cover" loading="lazy" decoding="async" />
          </div>
        </Reveal>
      </div>
    </section>);

}

/** Ad 5: the good-parent angle. Play that builds skills. */
const SKILLS = [
{
  icon: MessageCircle,
  title: "Builds vocabulary",
  body: "To get the sticker they want, they have to describe it. \"A dragon\" becomes \"a friendly green dragon eating ice cream\"."
},
{
  icon: Languages,
  title: "Works in 20+ languages",
  body: "Speak to it in your home language, or use it to practise a new one. The picture is the reward for saying it."
},
{
  icon: Pencil,
  title: "Fine motor skills",
  body: "Every sticker prints as an outline to colour in with the included pens, so screen time turns into pen time."
},
{
  icon: Lightbulb,
  title: "Their idea, every time",
  body: "Nothing prints until they imagine it first. They make the ideas; the printer just brings them to life."
}];


export function SkillChips({ className = "" }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {SKILLS.slice(0, 3).map(({ icon: Icon, title }) =>
      <li key={title} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-evergreen ${["bg-leaf-soft", "bg-sky", "bg-blush"][SKILLS.findIndex((s) => s.title === title)]}`}>
          <Icon size={14} strokeWidth={2.2} />
          {title}
        </li>
      )}
    </ul>);

}

export function LearningSection() {
  return (
    <section id="skills" className={band("bg-sky")}>
      <Snow />
      <div className="shell py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow text-evergreen">Play that teaches</p>
            <h2 className="mt-3 text-[32px] leading-[1.06] text-ink sm:text-[48px]">
              Four skills in <span className="text-evergreen">every sticker.</span>
            </h2>
            <p className="mt-5 max-w-[48ch] text-[16px] leading-relaxed text-ink/75">
              It looks like a toy. It works like a speaking, imagining and colouring lesson they never want to end.
            </p>
            <div className="mt-8 hidden lg:block">
              <BuyLink>Get yours now</BuyLink>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="-rotate-1 overflow-hidden rounded-[26px] border-[5px] border-white shadow-[8px_8px_0_0_#2D8CFF]">
              <Image src="https://media.base44.com/images/public/6aef4d3a8178059aef2d61ac/c008d3c11_printer-languages.jpg" originWidth={1122} originHeight={800} alt="A girl colouring stickers she printed in another language" fittingType="fill" className="h-full w-full object-cover mx-auto" loading="lazy" decoding="async" />
            </div>
          </Reveal>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map(({ icon: Icon, title, body }, i) =>
          <Reveal key={title} delay={i * 60}>
              <div className="sticker-card h-full p-6" style={{ "--pop": POPS[(i + 1) % POPS.length] }}>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${ICON_BG[i % ICON_BG.length]}`}>
                  <Icon size={20} strokeWidth={2.2} className="text-white" />
                </span>
                <h3 className="mt-4 text-[18px] font-bold leading-snug text-ink">{title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink/70">{body}</p>
              </div>
            </Reveal>
          )}
        </div>
        <div className="mt-10 text-center lg:hidden">
          <BuyLink>Get yours now</BuyLink>
        </div>
      </div>
    </section>);

}

/** Phone-only bar on the landing page: the buy button is always one tap away. */
export function HomeStickyCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      
      <div className="shell flex items-center gap-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-bold text-ink">AI Voice Sticker Printer</p>
          <p className="truncate text-[12px] font-medium text-evergreen">Free shipping · 30-day guarantee</p>
        </div>
        <BuyLink className="btn-berry shrink-0 px-6 py-3 text-[13px]">Get yours</BuyLink>
      </div>
    </div>);

}
