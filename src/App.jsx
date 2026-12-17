import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from '@/context/CartContext';
import Layout from '@/components/Layout';
// The two pages ad traffic lands on load with the first bundle; everything else loads on demand.
import Home from '@/pages/Home';
import AiVoiceStickerPrinter from '@/pages/AiVoiceStickerPrinter';
import { LegacyStickerRedirect } from '@/components/LegacyWixPaths';

const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const PolicyPage = lazy(() => import('@/pages/PolicyPage'));
const ThankYou = lazy(() => import('@/pages/ThankYou'));
const PageNotFound = lazy(() => import('./lib/PageNotFound'));
// Placeholder landing page for the next product (draft, noindex, not linked from the store).
const NextProduct = lazy(() => import('@/pages/NextProduct'));

// Served from a sub-path on GitHub Pages (e.g. /Point-Nemo-ds/), or "/" on a custom domain.
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

// Holds the page's space while a lazily loaded page arrives (usually a few milliseconds).
const page = (Component) => (
  <Suspense fallback={<div className="min-h-[60vh]" />}>
    <Component />
  </Suspense>
);

// A public storefront: no sign-in anywhere, so pages render straight away (no account check first).
function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router basename={BASENAME}>
        <ScrollToTop />
        <CartProvider>
          <Routes>
            <Route path="/new" element={page(NextProduct)} />
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/ai-voice-sticker-printer" element={<AiVoiceStickerPrinter />} />
              <Route path="/about" element={page(About)} />
              <Route path="/contact" element={page(Contact)} />
              {/* Order lookup was removed (Nov 2026): old links land on the support page */}
              <Route path="/track-order" element={<Navigate to="/contact" replace />} />
              <Route path="/policies/:policy" element={page(PolicyPage)} />
              <Route path="/thank-you" element={page(ThankYou)} />
              {/* One product: every shop-style address lands on the printer page */}
              <Route path="/shop" element={<LegacyStickerRedirect />} />
              <Route path="/printer" element={<LegacyStickerRedirect />} />
              <Route path="/product/:slug" element={<LegacyStickerRedirect />} />
              <Route path="/product-page/:slug" element={<LegacyStickerRedirect />} />
              {/* Old sign-in addresses: there are no accounts on this store */}
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/register" element={<Navigate to="/" replace />} />
              <Route path="*" element={page(PageNotFound)} />
            </Route>
          </Routes>
        </CartProvider>
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
