import { Link, useLocation } from "@/lib/nav";

export const PRODUCT_PATH = "/ai-voice-sticker-printer";

/**
 * Every secondary buy button: on the product page it scrolls to the buy panel (#buy);
 * anywhere else it goes to the product page's buy panel.
 */
export default function BuyLink({ className = "btn-berry", children }) {
  const { pathname } = useLocation();
  if (pathname === PRODUCT_PATH) {
    return (
      <a href="#buy" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={`${PRODUCT_PATH}#buy`} className={className}>
      {children}
    </Link>
  );
}
