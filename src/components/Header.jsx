import { useEffect, useState } from "react";
import { Link, useLocation } from "@/lib/nav";
import { Menu, X } from "lucide-react";
import CartButton from "@/components/CartButton";
import { StickerShape } from "@/components/holiday/Festive";
import { isHoliday } from "@/data/holiday";

const LINKS = [
  { label: "The Printer", to: "/ai-voice-sticker-printer" },
  { label: "How it works", to: "/#how-it-works" },
  { label: "FAQ", to: "/#faq" },
];

function Wordmark({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-baseline gap-1" aria-label="Point Nemo home">
      <span className="font-[Georgia,serif] text-[24px] font-bold leading-none tracking-tight text-evergreen">
        Point <span className="text-[#B8892C]">Nemo</span>
      </span>
      {isHoliday() ? (
        <StickerShape shape="star" color="#F0B429" size={16} className="-translate-y-2 transition-transform duration-300 group-hover:rotate-[72deg] group-hover:scale-125" />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-berry transition-transform duration-300 group-hover:scale-[1.8]" />
      )}
    </Link>
  );
}

const linkClass = (active) =>
  `relative inline-flex items-center text-[11.5px] uppercase tracking-[0.14em] transition-colors duration-200 ${
    active ? "text-evergreen" : "text-muted-foreground hover:text-evergreen"
  }`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // One product, so the bag is always there once something is in it.
  const showsCart = true;

  return (
    <header className={`border-b border-line bg-cream/90 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "shadow-[0_8px_24px_-16px_rgba(18,66,52,0.45)]" : ""}`}>
      <div className="shell flex h-16 items-center justify-between gap-4 sm:h-[74px]">
        <div className="flex items-center gap-9">
          <Wordmark />
          <nav className="hidden items-center gap-7 lg:flex">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={linkClass(pathname === link.to)}>
                {link.label}
                {pathname === link.to && (
                  <span className="absolute -bottom-1.5 left-0 h-px w-full bg-evergreen" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1 text-evergreen">
          <Link to="/ai-voice-sticker-printer#buy" className="btn-berry mr-2 hidden px-5 py-2.5 text-[11px] sm:inline-flex">
            Shop now
          </Link>
          {showsCart && <CartButton />}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="-mr-1 inline-flex h-11 w-11 items-center justify-center lg:hidden"
          >
            {open ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-cream lg:hidden">
          <nav className="shell flex flex-col py-2">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="border-b border-line/70 py-4 font-heading text-2xl text-evergreen last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
