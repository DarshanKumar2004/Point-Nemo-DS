import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { StringLights } from "@/components/holiday/Festive";

export default function Layout() {
  // On phones the announcement ribbon folds away once the shopper scrolls, so the sticky top bar
  // shrinks from ~97px to ~64px (matters most in the Facebook/Instagram in-app browser).
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="sticky top-0 z-40">
        <div className={`overflow-hidden transition-[max-height] duration-300 sm:max-h-none ${scrolled ? "max-h-0" : "max-h-9"}`}>
          <AnnouncementBar />
        </div>
        <div className="relative">
          <Header />
          <div className="absolute inset-x-0 top-full">
            <StringLights />
          </div>
        </div>
      </div>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
