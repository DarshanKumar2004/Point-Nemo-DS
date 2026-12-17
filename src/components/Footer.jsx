import { Link } from "@/lib/nav";
import { isHoliday } from "@/data/holiday";

const SHOP_LINKS = [
  { label: "AI Voice Sticker Printer", to: "/ai-voice-sticker-printer" },
  { label: "How it works", to: "/#how-it-works" },
  { label: "Reviews", to: "/#reviews" },
  { label: "FAQ", to: "/#faq" },
];

const HELP_LINKS = [
  { label: "About us", to: "/about" },
  { label: "Support", to: "/contact" },
  { label: "Refund Policy", to: "/policies/guarantee" },
];

const CONTACT_LINKS = [
  { label: "Send a message", to: "/contact" },
  { label: "Shipping", to: "/policies/shipping" },
  { label: "Privacy", to: "/policies/privacy" },
  { label: "Terms", to: "/policies/terms" },
];

function Column({ title, links }) {
  return (
    <div>
      <p className="text-[10.5px] uppercase tracking-[0.2em] text-gold">{title}</p>
      <ul className="mt-3 space-y-0.5 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="inline-block py-3 transition-colors duration-200 hover:text-cream">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-evergreen text-cream/70">
      {isHoliday() && <div aria-hidden className="candy-edge" />}
      <div className="shell py-16 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.7fr))] lg:gap-12">
          <div className="lg:pr-10">
            <p className="font-heading text-2xl text-cream">Point Nemo</p>
            <p className="mt-4 max-w-[46ch] text-sm leading-relaxed">
              The AI Voice Sticker Printer: a child says what they want, and it prints as a
              sticker to colour in. No ink, no mess, and a break from the tablet.
            </p>
          </div>

          <Column title="Shop" links={SHOP_LINKS} />
          <Column title="Help" links={HELP_LINKS} />
          <Column title="Contact" links={CONTACT_LINKS} />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[11px] tracking-wide text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Point Nemo. All rights reserved.</p>
          <p className="uppercase tracking-[0.14em]">
            Free tracked shipping · 30-day money-back guarantee · Secure Checkout
          </p>
        </div>
      </div>
    </footer>
  );
}
