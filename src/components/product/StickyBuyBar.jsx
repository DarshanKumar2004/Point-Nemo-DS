import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PRODUCT } from "@/data/product";
import Price from "@/components/product/Price";
import DiscountBadge from "@/components/product/DiscountBadge";

/** Phone-only buy bar, revealed once the product page's own buy button has scrolled away. */
export default function StickyBuyBar({ label, price, compareAt, busy, added, disabled, onBuy }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Watch the buy button: while it is off screen (above OR below), the bar carries the action.
    const target = document.querySelector("#buy .btn-berry");
    if (!target || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting), {
      rootMargin: "0px 0px -56px 0px",
    });
    io.observe(target);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-cream/95 backdrop-blur transition-transform duration-300 lg:hidden ${
        shown ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!shown}
    >
      <div className="shell flex items-center gap-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {label || PRODUCT.shortName}
          </p>
          {price && (
            <p className="flex flex-wrap items-baseline gap-1.5 text-[15px] leading-tight text-evergreen">
              <Price price={price} compareAt={compareAt} />
              <DiscountBadge
                price={price}
                compareAt={compareAt}
                className="rounded-sm bg-berry/10 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.1em] text-berry"
              />
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onBuy}
          disabled={disabled || busy}
          className="btn-berry shrink-0 px-6 py-3 text-[11.5px]"
        >
          {busy && <Loader2 size={14} className="animate-spin" />}
          {busy ? "Adding…" : added ? "Added" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
