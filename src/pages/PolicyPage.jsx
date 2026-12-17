import { useEffect } from "react";
import { Link, useParams } from "@/lib/nav";
import { ArrowLeft } from "lucide-react";
import { POLICIES } from "@/data/policies";
import Reveal from "@/components/Reveal";

export default function PolicyPage() {
  const { policy } = useParams();
  // An old "returns" bookmark lands on the guarantee page instead of a dead end.
  const data = POLICIES[policy] || (policy === "returns" ? POLICIES.guarantee : null);

  // Name the tab after the policy (it showed the generic "Policy Page" before).
  useEffect(() => {
    document.title = `${data ? data.title : "Page not found"} | Point Nemo`;
  }, [data]);

  if (!data) {
    return (
      <div className="shell py-24 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 font-heading text-3xl text-ink">This page doesn't exist</h1>
        <Link to="/" className="btn-dark mt-7">
          Back home
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <section className="border-b border-line bg-sand">
        <div className="shell py-10 sm:py-14">
          <Reveal>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-ink"
            >
              <ArrowLeft size={13} /> Home
            </Link>
            <h1 className="mt-4 text-[30px] leading-[1.1] text-ink sm:text-[40px]">{data.title}</h1>
            <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
              {data.intro}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[0.6fr_1.4fr]">
        <aside className="hidden lg:block">
          <p className="eyebrow">On this page</p>
          <ul className="mt-4 space-y-2.5 text-[13px] text-muted-foreground">
            {data.sections.map((section, i) => (
              <li key={section.heading}>
                <a
                  href={`#section-${i}`}
                  className="transition-colors hover:text-ink"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-sm border border-line bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Questions</p>
            <Link to="/contact" className="mt-2 block text-[13px] text-ink underline underline-offset-4">
              Send us a message
            </Link>
          </div>
        </aside>

        <div className="max-w-2xl">
          {data.sections.map((section, i) => (
            <Reveal key={section.heading} delay={i * 40}>
              <section id={`section-${i}`} className="mb-9 scroll-mt-32">
                <h2 className="text-[21px] leading-snug text-ink">{section.heading}</h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="text-[14.5px] leading-relaxed text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}

          <div className="rounded-sm border border-line bg-white p-6">
            <p className="font-heading text-xl text-ink">Still need a hand?</p>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Use the support form and we'll reply within one business day.
            </p>
            <Link to="/contact" className="btn-dark mt-5">
              Contact support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
