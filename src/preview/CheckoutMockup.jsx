import "./checkout-mockup.css";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { TRIMMER, money } from "@/data/trimmer";
import { Lock } from "@/components/Icons";

const FIELDS = {
  "Customer details": ["Email", "First name", "Last name", "Phone"],
  "Delivery details": ["Country/Region", "Address", "City", "State", "ZIP / Postal code"],
};

/** A picture of Wix's checkout in our colors. The boxes are drawn, so nothing can be typed or paid. */
export default function CheckoutMockup() {
  const { summary, itemCount } = useCart();
  const [look, setLook] = useState("new");
  const total = itemCount ? money(summary?.priceSummary?.subtotal?.amount ?? 0) : money(TRIMMER.price);
  return (
    <div className="ck-page">
      <div className="wrap narrow ck-intro">
        <h1>Checkout, matched to the site</h1>
        <p>A picture of the Wix checkout, not the real one. Colors, wordmark, corners and buttons can change. Wix keeps its own layout and lettering, so the site uses Wix's lettering too.</p>
        <div className="ck-switch" role="group" aria-label="Compare">
          <button type="button" aria-pressed={look === "new"} onClick={() => setLook("new")}>Planned</button>
          <button type="button" aria-pressed={look === "old"} onClick={() => setLook("old")}>Today</button>
        </div>
      </div>
      <div className={`ck ${look}`}>
        <div className="ck-top">{look === "new" ? <span className="wordmark">Point Nemo</span> : null}<span className="ck-bag" /></div>
        <div className="ck-sum"><span>Show summary ({itemCount || 1} {itemCount > 1 ? "items" : "item"})</span><strong>{total}</strong></div>
        <div className="ck-body">
          <p className="ck-express"><span>Express checkout</span></p>
          {Object.entries(FIELDS).map(([title, fields]) => (
            <section key={title}>
              <h2>{title}</h2>
              {fields.map((f) => <div className="ck-field" key={f}>{f}</div>)}
            </section>
          ))}
          <div className="ck-btn">Continue</div>
          <h2 className="ck-later">Delivery method</h2>
          <h2 className="ck-later">Payment</h2>
          <div className="ck-totals">
            <p><span>Subtotal</span><span>{total}</span></p>
            <p><span>Delivery</span><span>Free</span></p>
            <p className="ck-total"><span>Total before tax</span><span>{total}</span></p>
          </div>
          <div className="ck-btn ck-order">Place Order</div>
          <p className="ck-foot">Terms & Conditions&ensp;Privacy Policy&ensp;Return Policy&ensp;Contact Us</p>
          <p className="ck-foot"><Lock /> Secure Checkout</p>
        </div>
      </div>
    </div>
  );
}
