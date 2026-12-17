import { useEffect } from "react";
import { Link } from "@/lib/nav";

/** A mistyped or old address: keep the shopper in the store with a way straight to the printer. */
export default function PageNotFound() {
  useEffect(() => {
    document.title = "Page not found | Point Nemo";
  }, []);

  return (
    <section className="bg-cream">
      <div className="shell max-w-2xl py-20 text-center sm:py-28">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-4 text-[32px] leading-tight text-evergreen sm:text-[44px]">This page has floated away.</h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground">
          The link may be old or mistyped. The AI Voice Sticker Printer is still right here.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/ai-voice-sticker-printer" className="btn-berry">See the printer</Link>
          <Link to="/" className="btn-outline">Home</Link>
        </div>
      </div>
    </section>
  );
}
