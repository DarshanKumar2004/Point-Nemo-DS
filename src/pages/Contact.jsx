import { useEffect, useState } from "react";
// Static hosting has no server, so messages go to a form service. Set VITE_CONTACT_FORM_ENDPOINT at
// build time (GitHub repo > Settings > Variables > CONTACT_FORM_ENDPOINT).
const ENDPOINT = import.meta.env.VITE_CONTACT_FORM_ENDPOINT || "";
const TOPICS = ["Order status", "Refund", "Question before buying", "Something else"];

export default function Contact() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const sending = status === "sending";
  useEffect(() => { document.title = "Contact | Point Nemo"; }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const data = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]));
    // "website" is hidden from people; only bots fill it in.
    if (data.website) { setStatus("sent"); return; }
    delete data.website;
    setError("");
    setStatus("sending");
    try {
      if (!ENDPOINT) throw new Error("This form isn't connected yet, so your message was not sent.");
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: `Point Nemo support: ${data.subject || "message"}` }),
      });
      if (!res.ok) throw new Error("Your message was not sent. Check your connection and try again.");
      setStatus("sent");
    } catch (err) {
      setError(err?.message || "Your message was not sent. Try again.");
      setStatus("idle");
    }
  };

  return (
    <>
      <section className="band blush page-head"><div className="wrap narrow">
        <h1>Send us a message</h1>
        <p className="lede">Ask about an order, a refund or the trimmer itself. We reply by email within one business day.</p>
      </div></section>
      <section className="band"><div className="wrap narrow">
        {status === "sent" ? (
          <div role="status"><h2>Message sent</h2><p>We'll reply within one business day, Monday to Friday.</p></div>
        ) : (
          <form className="form" onSubmit={submit} aria-busy={sending}>
            <div aria-hidden="true" className="trap"><input type="text" name="website" tabIndex={-1} autoComplete="off" /></div>
            <label>Your name<input id="c-name" name="name" required autoComplete="name" maxLength={120} /></label>
            <label>Email<input id="c-email" name="email" type="email" required autoComplete="email" maxLength={254} /></label>
            <label>Order number, if you have one<input id="c-order" name="orderNumber" maxLength={20} /></label>
            <label>What's it about?<select id="c-topic" name="subject">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="full">Message<textarea id="c-message" name="message" required minLength={10} maxLength={5000} rows={6} /></label>
            {error && <p role="alert" className="warn full">{error}</p>}
            <button type="submit" className="btn full" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
          </form>
        )}
      </div></section>
    </>
  );
}
