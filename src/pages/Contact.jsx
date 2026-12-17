import { useState } from "react";
// Static hosting has no server, so messages go to a form service (Formspree, FormSubmit, Wix Forms
// webhook, ...). Set VITE_CONTACT_FORM_ENDPOINT at build time (GitHub repo > Settings > Variables).
const FORM_ENDPOINT = import.meta.env.VITE_CONTACT_FORM_ENDPOINT || "";
import { MessageSquare, Clock, Package, Loader2, Send, CheckCircle2 } from "lucide-react";
import Reveal from "@/components/Reveal";

const FAQ = [
  {
    q: "Where is my order?",
    a: "Your tracking link is emailed as soon as your parcel is scanned. Can't find it? Send us your order number with the form on this page and we'll send it again.",
  },
  {
    q: "How long does delivery take?",
    a: "Every order ships with tracking. Free standard shipping delivers in as quick as 8 days, or choose Express ($7.99) at checkout for delivery in as quick as 5 days.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "Orders are fulfilled as soon as they're placed, so message us with your order number straight away and we'll do our best. If it's already on its way, our 30-day money-back guarantee still has you covered.",
  },
  {
    q: "What is your money-back guarantee?",
    a: "If it isn't right, contact us within 30 days of delivery and we'll refund you. Use the form on this page with your order number.",
  },
];

export default function Contact() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const sending = status === "sending";
  const fieldClass = "mt-1.5 w-full rounded-sm border border-line bg-cream px-3 text-[16px] outline-none transition-colors focus:border-ink/40";
  const labelClass = "text-[11px] uppercase tracking-[0.14em] text-muted-foreground";

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const fields = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      // "website" is a field hidden from people; bots fill it and the server discards the message.
      ["name", "email", "orderNumber", "subject", "message", "website"].map((key) => [
        key, String(fields.get(key) || "").trim(),
      ])
    );
    setError("");
    setStatus("sending");
    try {
      // Bots fill the hidden "website" field; drop those quietly.
      if (payload.website) {
        setStatus("sent");
        return;
      }
      if (!FORM_ENDPOINT) throw new Error("The contact form isn't connected yet. Please try again later.");
      delete payload.website;
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...payload, _subject: `Point Nemo support: ${payload.subject || "message"}` }),
      });
      if (!res.ok) throw new Error("We couldn't send your message. Please try again.");
      setStatus("sent");
    } catch (failure) {
      setError(failure?.message || "We couldn't send your message. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <div>
      <section className="border-b border-line bg-sand">
        <div className="shell py-10 sm:py-14">
          <Reveal>
            <p className="eyebrow">Support</p>
            <h1 className="mt-3 text-[32px] leading-[1.08] text-ink sm:text-[42px]">
              We're here to help.
            </h1>
            <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-muted-foreground">
              Questions about an order, a refund, or a product before you buy? Send us a note and a
              real person will reply.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Form */}
        <Reveal>
          {status === "sent" ? (
            <div role="status" className="rounded-sm border border-success/25 bg-success/[0.04] p-6 sm:p-8">
              <CheckCircle2 size={22} strokeWidth={1.6} className="text-success" />
              <h2 className="mt-3 text-[22px] leading-snug text-ink">MESSAGE SENT</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                Thanks — we've got it. A real person replies within one business day, Monday to Friday.
              </p>
              <button type="button" onClick={() => setStatus("idle")} className="btn-outline mt-6">
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={submit} aria-busy={sending} className="rounded-sm border border-line bg-card p-6 sm:p-8">
              <h2 className="text-[22px] text-ink">Send us a message</h2>
              <p className="mt-1.5 text-[13px] text-muted-foreground">
                Tell us what's going on and we'll reply by email within one business day.
              </p>
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <fieldset disabled={sending} className="mt-6 min-w-0 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "name", label: "Your name *", type: "text", placeholder: "Jamie Rivera", maxLength: 120 },
                    { name: "email", label: "Email *", type: "email", placeholder: "you@example.com", maxLength: 254 },
                  ].map((field) => (
                    <label key={field.name} className="block">
                      <span className={labelClass}>{field.label}</span>
                      <input name={field.name} type={field.type} required autoComplete={field.name}
                        maxLength={field.maxLength} placeholder={field.placeholder} className={`${fieldClass} h-11`} />
                    </label>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>Order number (optional)</span>
                    <input name="orderNumber" maxLength={20} placeholder="1001" className={`${fieldClass} h-11`} />
                  </label>
                  <label className="block">
                    <span className={labelClass}>Topic</span>
                    <select name="subject" defaultValue="Order status" className={`${fieldClass} h-11`}>
                      {["Order status", "Money-back guarantee", "Product question", "Something else"].map((subject) => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className={labelClass}>Message *</span>
                  <textarea name="message" required minLength={10} maxLength={5000} rows={5}
                    placeholder="Tell us what's going on…" className={`${fieldClass} py-2.5`} />
                </label>
                {error && (
                  <p role="alert" className="rounded-sm border border-sale/30 bg-sale/5 px-4 py-3 text-[13px] leading-relaxed text-sale">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={sending} className="btn-dark w-full">
                  {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {sending ? "SENDING…" : "SEND MESSAGE"}
                </button>
                <p className="text-center text-[11.5px] text-muted-foreground">
                  We only use your details to answer this message.
                </p>
              </fieldset>
            </form>
          )}
        </Reveal>

        {/* Side info */}
        <Reveal delay={90}>
          <div className="space-y-4">
            {[
              {
                icon: Clock,
                title: "Response time",
                body: "We reply within one business day, Monday to Friday.",
              },
              {
                icon: Package,
                title: "Order questions",
                body: "Include your order number and we can answer in the first reply.",
              },
              {
                icon: MessageSquare,
                title: "Already ordered?",
                body: "Your tracking link is in your shipping email. Can't find it? Send us your order number.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-sm border border-line bg-white p-5">
                <div className="flex items-start gap-3">
                  <Icon size={17} strokeWidth={1.6} className="mt-0.5 text-success" />
                  <div>
                    <p className="text-[14px] font-medium text-ink">{title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <h2 className="text-[20px] text-ink">Quick answers</h2>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {FAQ.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[13.5px] text-ink">
                    {item.q}
                    <span className="text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="-mt-1 pb-3.5 pr-6 text-[13px] leading-relaxed text-muted-foreground">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
