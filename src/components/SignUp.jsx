// The free shipping pop-up, which collects emails for our offers. Shipping is free on every order, so
// it says so and never makes the email a condition of it, and the button says what the email is for. It shows once per visit at most, and stays away for 30 days after a "no".
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { Close } from "@/components/Icons";
import { PREVIEW, PRODUCT_PATH } from "@/data/trimmer";
import { subscribe } from "@/rest/wix-support";

const KEY = "pn_signup";
const WAIT = 2000;
const REST = 30 * 24 * 60 * 60 * 1000;

/** "joined" for good, or the time of the last "no". */
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const remember = (v) => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } };
/** `?signup=show` brings it up again after a "no", for checks. */
const asked = () => new URLSearchParams(window.location.search).get("signup") === "show";
const resting = () => { const v = recall(); return !asked() && (v === "joined" || Date.now() - Number(v || 0) < REST); };

export default function SignUp() {
  const { pathname } = useLocation();
  const { isOpen, itemCount } = useCart();
  const [due, setDue] = useState(false);
  const [status, setStatus] = useState("idle");
  const dialog = useRef(null);
  const shown = useRef(false);
  // Only while someone is looking around: not over the cart, nor once they have picked something.
  const browsing = [PRODUCT_PATH, "/"].includes(pathname.replace(/(.)\/$/, "$1")) && !isOpen && !itemCount;

  useEffect(() => {
    if (resting()) return undefined;
    const t = window.setTimeout(() => setDue(true), WAIT);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    // Never on top of an enlarged picture.
    if (!due || !browsing || shown.current || resting() || document.querySelector("dialog[open]")) return;
    shown.current = true;
    dialog.current.showModal();
  }, [due, browsing]);

  const close = () => dialog.current.close();
  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      // "website" is hidden from people; only bots fill it in.
      if (!PREVIEW && !data.get("website")) await subscribe(String(data.get("email")).trim());
      remember("joined");
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <dialog
      className="signup" ref={dialog} aria-labelledby="signup-title"
      onClose={() => { if (recall() !== "joined") remember(String(Date.now())); }}
      onClick={(e) => { if (e.target === dialog.current) close(); }}
    >
      <div>
        <button type="button" className="icon-btn" aria-label="Close" onClick={close}><Close /></button>
        {status === "done" ? (
          <div role="status">
            <h2 id="signup-title">Your free shipping is on</h2>
            <p>It's on every order, with nothing to enter at checkout. Our offers will come by email.</p>
            <button type="button" className="btn wide" onClick={close}>Start shopping</button>
          </div>
        ) : (
          <>
            <h2 id="signup-title">Claim your free shipping</h2>
            <p>It's on every order. Put in your email and you'll get our offers too.</p>
            <form onSubmit={submit} aria-busy={status === "sending"}>
              <div aria-hidden="true" className="trap"><input type="text" name="website" tabIndex={-1} autoComplete="off" /></div>
              <label htmlFor="signup-email" className="sr">Your email</label>
              <input id="signup-email" name="email" type="email" required autoComplete="email" maxLength={254} placeholder="Your email" />
              {status === "failed" && <p role="alert" className="warn">That didn't go through. Try again in a moment.</p>}
              <button type="submit" className="btn wide" disabled={status === "sending"}>{status === "sending" ? "One moment…" : "Claim it and get offers"}</button>
              <p className="fine">We'll email you our offers. Unsubscribe any time. <Link to="/policies/privacy" onClick={close}>Privacy</Link></p>
            </form>
            <button type="button" className="link" onClick={close}>Just the free shipping</button>
          </>
        )}
      </div>
    </dialog>
  );
}
