import { useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import SignUp from "@/components/SignUp";
import Wordmark from "@/components/Wordmark";
import { Bag } from "@/components/Icons";
import { PREVIEW, PRODUCT_PATH } from "@/data/trimmer";

function CartButton() {
  const { itemCount, setIsOpen } = useCart();
  return (
    <button type="button" className="icon-btn" onClick={() => setIsOpen(true)} aria-label={`Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}>
      <Bag />
      {itemCount > 0 && <span className="count">{itemCount}</span>}
    </button>
  );
}

function PreviewBar() {
  const go = useNavigate();
  const { setIsOpen } = useCart();
  useEffect(() => {
    const open = () => { setIsOpen(false); go("/checkout-mockup"); };
    window.addEventListener("preview-checkout", open);
    return () => window.removeEventListener("preview-checkout", open);
  }, [go, setIsOpen]);
  return (
    <div className="preview-bar">
      <span>Draft prices</span>
      <span className="preview-links">
        <button type="button" onClick={() => go("/")}>Home</button>
        <button type="button" onClick={() => go(PRODUCT_PATH)}>Product</button>
        <button type="button" onClick={() => go("/checkout-mockup")}>Checkout</button>
      </span>
    </div>
  );
}

export default function Layout() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {PREVIEW && <PreviewBar />}
      <header className="top">
        <div className="wrap top-in">
          <Wordmark />
          <nav aria-label="Main">
            <Link to={PRODUCT_PATH}>Shop</Link>
            <Link to="/#how">How it works</Link>
            <Link to={`${PRODUCT_PATH}#questions`}>Questions</Link>
          </nav>
          <CartButton />
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <p className="wordmark">Point Nemo</p>
          <ul>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/policies/shipping">Shipping</Link></li>
            <li><Link to="/policies/guarantee">Refunds</Link></li>
            <li><Link to="/policies/privacy">Privacy</Link></li>
            <li><Link to="/policies/terms">Terms</Link></li>
            <li><Link to="/about">About</Link></li>
          </ul>
          <p className="fine">© {new Date().getFullYear()} Point Nemo</p>
        </div>
      </footer>
      <CartDrawer />
      <SignUp />
    </>
  );
}
