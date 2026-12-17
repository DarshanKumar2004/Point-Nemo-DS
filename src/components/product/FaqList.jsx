import Reveal from "@/components/Reveal";
import { PRODUCT } from "@/data/product";
import { Link } from "@/lib/nav";
import { Snow } from "@/components/holiday/Festive";
import { isHoliday } from "@/data/holiday";

/** The question list. All six questions, one open at a time is not enforced — details are native. */
export default function FaqList({
  id,
  product = PRODUCT,
  eyebrow = "FAQ",
  heading = "Questions, answered",
  limit,
}) {
  const items = product.faqs.slice(0, limit || product.faqs.length);

  return (
    <section id={id} className={`scroll-mt-28 ${isHoliday() ? "xmas-band" : "bg-cream"}`}>
      <Snow />
      <div className="shell max-w-3xl py-16 sm:py-24">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-3 text-[27px] leading-tight text-evergreen sm:text-[38px]">{heading}</h2>

          <div className="mt-8 space-y-3">
            {items.map((item) => (
              <details key={item.q} className="group rounded-2xl border-2 border-ink/90 bg-white shadow-[3px_3px_0_0_#F0B429] transition-shadow open:shadow-[3px_3px_0_0_#2BB673]">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold leading-snug text-evergreen">
                  {item.q}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-berry text-[18px] font-bold leading-none text-white transition-transform duration-200 group-open:rotate-45 group-open:bg-leaf">
                    +
                  </span>
                </summary>
                <p className="-mt-1 max-w-[62ch] px-5 pb-4 pr-11 text-[13.5px] leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          <p className="mt-6 text-[13px] text-muted-foreground">
            Still unsure?{" "}
            <Link to="/contact" className="text-evergreen underline underline-offset-4">
              Send us a message
            </Link>{" "}
            and a real person will reply.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
