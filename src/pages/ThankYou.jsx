import { useEffect } from "react";
import { Link } from "@/lib/nav";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { trackPurchase } from "@/lib/pixel";
import { SITE } from "@/data/site";

/** Where Wix checkout sends buyers after paying. Records the purchase for the Meta Pixel. */
export default function ThankYou() {
  const { refreshCart } = useCart();

  useEffect(() => {
    document.title = "Thank you | Point Nemo";
    const params = new URLSearchParams(window.location.search);
    trackPurchase(params.get("orderId") || params.get("order_id") || "");
    refreshCart?.();
  }, [refreshCart]);

  return (
    <section className="bg-cream">
      <div className="shell max-w-2xl py-20 text-center sm:py-28">
        <CheckCircle2 size={44} strokeWidth={1.4} className="mx-auto text-evergreen" />
        <h1 className="mt-6 text-[34px] leading-tight text-evergreen sm:text-[46px]">Thank you for your order!</h1>
        <p className="mx-auto mt-4 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">
          Your confirmation email is on its way, and we'll email the tracking link as soon as it ships.
        </p>
        <p className="mx-auto mt-4 max-w-[52ch] text-[14px] italic text-muted-foreground">{SITE.giftTip}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn-berry">Back to the shop</Link>
        </div>
      </div>
    </section>
  );
}
