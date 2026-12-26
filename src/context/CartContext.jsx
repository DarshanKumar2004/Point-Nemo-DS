// Cart state — mirrors the Wix SERVER cart (never a local copy). Wrap the app in <CartProvider>;
// every component reads useCart(). Data wiring is correct as-is — do not restyle or re-derive it.
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getCurrentCart,
  estimateCurrentCart,
  addToCart as apiAdd,
  removeFromCart as apiRemove,
  updateCartItemQuantity as apiQty,
  checkout as apiCheckout,
  warmCheckout,
  takeWarmCheckout,
  clearWarmCheckout,
} from "@/rest/wix-store-cart";
import { trackInitiateCheckout, rememberCheckout } from "@/lib/pixel";

const CartContext = createContext(null);
const REOPEN_KEY = "pn_reopen_cart";

export function CartProvider({ children }) {
  const [cart, setCartState] = useState(null);
  // The calculated summary (after-discount subtotal, cart-level discount) — from the estimate, never
  // summed in the client. Refreshed with every cart change; null while unknown or when the estimate
  // fails, in which case surfaces fall back to cart.subtotal.
  const [summary, setSummary] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // The cart helpers throw on refusal with a buyer-readable reason — an empty cart, or line items
  // whose status isn't IN_STOCK. Hold the message so the drawer can show it; without
  // this the rejection is unhandled and the shopper sees the spinner stop with nothing said.
  const [error, setError] = useState(null);
  // Checkout opens on Wix, which takes a few seconds. The redirect URL is prepared as soon as the
  // drawer opens (it has no side effects: the cart id IS the checkout id), so tapping the button
  // navigates straight away instead of waiting on an API round trip first.
  const [checkingOut, setCheckingOut] = useState(false);

  // Every cart write goes through here so the summary always describes the cart on screen.
  const setCart = useCallback((next) => {
    setCartState(next);
    if (!next?.lineItems?.length) { setSummary(null); return; }
    estimateCurrentCart().then((s) => setSummary(s)).catch(() => setSummary(null));
  }, []);
  const refreshCart = useCallback(async () => setCart(await getCurrentCart()), [setCart]);
  // Coming back from checkout's "Edit" link (?cart=open): open the drawer, then tidy the address bar.
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("cart") === "open") {
        setIsOpen(true);
        url.searchParams.delete("cart");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
      // Coming back from checkout with the browser's back button: most phone browsers (and the
      // Facebook/Instagram in-app browser) reload the page instead of restoring it, which closed the
      // cart. Reopen it once if the shopper left for checkout in the last hour.
      const left = Number(sessionStorage.getItem(REOPEN_KEY) || 0);
      sessionStorage.removeItem(REOPEN_KEY);
      if (left && Date.now() - left < 60 * 60 * 1000) setIsOpen(true);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    refreshCart();
    const onVisible = () => document.visibilityState === "visible" && refreshCart();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refreshCart]);

  const itemCount = (cart?.lineItems ?? []).reduce((n, li) => n + (li.quantityInfo?.confirmedQuantity || 0), 0);
  const cartKey = (cart?.lineItems ?? []).map((li) => `${li.id}:${li.quantityInfo?.confirmedQuantity}`).join("|");

  // Warm the checkout handoff while the shopper is still deciding. One request at a time, and only
  // for a cart that has something in it (see warmCheckout in wix-store-cart).
  useEffect(() => {
    if (!isOpen || !cartKey) return;
    warmCheckout();
  }, [isOpen, cartKey]);

  // Every mutation runs through here so a rejection always lands somewhere visible. `run` keeps the
  // cart untouched on failure — the server stays the source of truth — and re-reads it for anything
  // that may have changed underneath (an item selling out between page load and checkout).
  const run = async (fn, { reread = false } = {}) => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      // Our own refusals are written for shoppers; Wix's raw answers are not.
      const raw = !e?.message || /^Wix API error|[{}]/.test(e.message);
      setError(raw ? "That didn't go through, and nothing was charged. Try again in a moment." : e.message);
      setIsOpen(true); // Surface refusals even when adding from a card or PDP with the drawer closed.
      if (reread) await refreshCart().catch(() => {});
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Every cart change invalidates a warmed checkout URL: it was minted for the previous contents.
  // items: [{ product, variant, quantity }]
  const addToCart = async (items) =>
    run(async () => {
      setCart(await apiAdd(items));
      clearWarmCheckout();
      setIsOpen(true);
    });
  const removeItem = (lineItemId) => run(async () => {
    setCart(await apiRemove(lineItemId));
    clearWarmCheckout();
  });
  const updateQuantity = (lineItemId, qty) => run(async () => {
    setCart(await apiQty(lineItemId, qty));
    clearWarmCheckout();
  });
  // `how` marks the button that was pressed, so only that one says it is opening.
  const checkout = async (how = true) => {
    setCheckingOut(how);
    const res = await run(async () => {
      const value = Number(summary?.priceSummary?.subtotal?.amount ?? cart?.subtotal?.amount) || undefined;
      trackInitiateCheckout(value);
      rememberCheckout(value, itemCount);
      const leave = (url) => {
        try {
          sessionStorage.setItem(REOPEN_KEY, String(Date.now()));
        } catch {
          /* ignore */
        }
        window.location.assign(url);
        return true;
      };
      // A warmed URL for exactly this cart (< 4 min old) hands over with no further awaiting.
      const warm = takeWarmCheckout(cart);
      if (warm) return leave(warm);
      const url = await apiCheckout();
      // Only the preview's stand-in cart returns no address: it opens its own checkout picture.
      if (!url) return null;
      return leave(url);
    }, { reread: true });
    // Leaving for Wix: keep "Opening secure checkout…" on screen. Reset only if it failed, or if the
    // shopper comes back to this page (back button restores it from the cache).
    if (res === null) setCheckingOut(false);
  };

  /** Put one more thing in the cart, then go straight to checkout with it. */
  const checkoutWith = async (item) => {
    setCheckingOut("with");
    const added = await run(async () => {
      setCart(await apiAdd([item]));
      clearWarmCheckout();
      return true;
    });
    if (added === null) { setCheckingOut(false); return; }
    await checkout("with");
  };

  useEffect(() => {
    const onShow = (e) => e.persisted && setCheckingOut(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  return (
    <CartContext.Provider value={{ cart, summary, itemCount, isOpen, setIsOpen, loading, error, clearError: () => setError(null), addToCart, removeItem, updateQuantity, checkout, checkoutWith, checkingOut, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
