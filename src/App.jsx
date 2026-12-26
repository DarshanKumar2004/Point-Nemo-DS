import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import Layout from "@/components/Layout";
import { CartProvider } from "@/context/CartContext";
import { PREVIEW, PRODUCT_PATH } from "@/data/trimmer";
import Home from "@/pages/Home";
import Product from "@/pages/Product";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import PolicyPage from "@/pages/PolicyPage";
import Checkout from "@/pages/Checkout";
import ThankYou from "@/pages/ThankYou";
import PageNotFound from "@/pages/PageNotFound";
import CheckoutMockup from "@/preview/CheckoutMockup";

// Served from a sub-path on GitHub Pages, or "/" on the custom domain.
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;
// The preview is one file with no server behind it, so it keeps its place in memory.
const Router = PREVIEW ? MemoryRouter : BrowserRouter;
// The preview can open on any page, as in preview.html#/split-end-trimmer.
const start = window.location.hash.startsWith("#/") ? window.location.hash.slice(1) : "/";

// Addresses from the earlier store, still in old ads, posts and emails.
const OLD = ["/ai-voice-sticker-printer", "/printer", "/product/:slug", "/product-page/:slug", "/new", "/login", "/register"];

export default function App() {
  return (
    <Router {...(PREVIEW ? { initialEntries: [start] } : { basename: BASENAME })}>
      <ScrollToTop />
      <CartProvider>
        <Routes>
          <Route path="/checkout" element={<Checkout />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path={PRODUCT_PATH} element={<Product />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/policies/:policy" element={<PolicyPage />} />
            <Route path="/thank-you" element={<ThankYou />} />
            <Route path="/track-order" element={<Navigate to="/contact" replace />} />
            <Route path="/shop" element={<Navigate to={PRODUCT_PATH} replace />} />
            {OLD.map((p) => <Route key={p} path={p} element={<Navigate to="/" replace />} />)}
            {PREVIEW && <Route path="/checkout-mockup" element={<CheckoutMockup />} />}
            <Route path="*" element={<PageNotFound />} />
          </Route>
        </Routes>
      </CartProvider>
    </Router>
  );
}
