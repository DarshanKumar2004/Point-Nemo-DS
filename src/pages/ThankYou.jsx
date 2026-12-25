import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { trackPurchase } from "@/lib/pixel";
import { DELIVERY } from "@/data/trimmer";

/** Where Wix checkout sends buyers after paying. Records the purchase for the Meta Pixel. */
export default function ThankYou() {
  const { refreshCart } = useCart();
  useEffect(() => {
    document.title = "Thank you | Point Nemo";
    const q = new URLSearchParams(window.location.search);
    trackPurchase(q.get("orderId") || q.get("order_id") || "");
    refreshCart?.();
  }, [refreshCart]);
  return (
    <section className="band blush page-head tall"><div className="wrap narrow">
      <h1>Thank you. It's on its way to being packed.</h1>
      <p className="lede">Your confirmation email is coming now. Packing takes {DELIVERY.pack}, and then we email your tracking link.</p>
      <Link to="/#how" className="btn">See how to use it</Link>
    </div></section>
  );
}
