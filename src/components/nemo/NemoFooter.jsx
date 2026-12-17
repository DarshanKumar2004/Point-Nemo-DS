import { Link } from 'react-router-dom';
import { BRAND } from '@/data/nextBrand';

export default function NemoFooter() {
  return (
    <footer className="bg-abyss text-drift">
      <div className="max-w-6xl mx-auto px-5 py-12 grid sm:grid-cols-3 gap-8 text-sm">
        <div>
          <p className="font-heading text-lg text-shell">{BRAND.name}</p>
          <p className="mt-2">{BRAND.tagline}</p>
          <p className="mt-2">{BRAND.promise}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link to="/ai-voice-sticker-printer">AI Voice Sticker Printer (still on sale)</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div className="flex flex-col gap-2">
          <Link to="/policies/guarantee">Refund policy</Link>
          <Link to="/policies/shipping">Shipping policy</Link>
          <Link to="/policies/privacy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
