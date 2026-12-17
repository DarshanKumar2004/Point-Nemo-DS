import { Link } from "@/lib/nav";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { Image } from "@/components/ui/image";

const PRINCIPLES = [
  {
    title: "We only stock what we would use",
    body: "If it doesn't solve a real, everyday problem — or feel good in the hand — it doesn't make the list. That's why the collection is short.",
  },
  {
    title: "Honest pricing, no games",
    body: "We price what the product is worth, not what a countdown timer says. Where a design is marked down, the price shown is the price you pay at Secure Checkout.",
  },
  {
    title: "Support that replies",
    body: "One team, one inbox. Orders, delivery, the money-back guarantee — you get a human answer, usually within a day.",
  },
];

export default function About() {
  return (
    <div>
      <section className="border-b border-line bg-sand">
        <div className="shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h1 className="mt-4 text-[32px] leading-[1.08] text-ink sm:text-[44px]">
              A small shop for things that quietly work.
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Point Nemo started with a simple frustration: buying everyday things meant wading
              through thousands of near-identical listings, none of which you could trust. So we
              built the opposite — a short, edited shelf.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="aspect-[16/11] overflow-hidden rounded-sm border border-line bg-white">
              <Image
                src="https://media.base44.com/images/public/6ae8f538fecf989a16c53dba/6e7fa17ce_generated_6907ab1f.png"
                alt="A minimal studio workspace with parcels ready to ship"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="shell py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
          {PRINCIPLES.map((item, i) => (
            <Reveal key={item.title} delay={i * 90}>
              <p className="font-heading text-[13px] uppercase tracking-[0.18em] text-success">
                0{i + 1}
              </p>
              <h2 className="mt-3 text-[22px] leading-snug text-ink">{item.title}</h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-muted-foreground">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-ink text-cream">
        <div className="shell max-w-3xl py-14 sm:py-20">
          <Reveal>
            <h2 className="text-[26px] leading-tight text-cream sm:text-[34px]">
              How an order actually works
            </h2>
            <div className="mt-8 space-y-7">
              {[
                {
                  step: "You order",
                  body: "Payment happens at Secure Checkout, with the methods you already trust. You'll get a confirmation email with your order number instantly.",
                },
                {
                  step: "We ship it",
                  body: "Your order is fulfilled right away and shipped with tracking. You receive the tracking link as soon as it's scanned.",
                },
                {
                  step: "It arrives",
                  body: "Free standard shipping delivers in as quick as 8 days, or Express in as quick as 5 days. If it isn't right, contact us within 30 days of delivery and we'll refund you.",
                },
              ].map((row) => (
                <div key={row.step} className="border-l border-cream/15 pl-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-cream/45">{row.step}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-cream/75">{row.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="shell py-14 text-center sm:py-20">
        <Reveal>
          <h2 className="mx-auto max-w-lg text-[26px] leading-tight text-ink sm:text-[34px]">
            Ready to see it print?
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/ai-voice-sticker-printer" className="btn-berry">
              See the printer <ArrowRight size={15} />
            </Link>
            <Link to="/contact" className="btn-outline">
              Talk to us
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
