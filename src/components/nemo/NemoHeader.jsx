import { Link } from 'react-router-dom';
import { Waves } from 'lucide-react';
import { BRAND } from '@/data/nextBrand';

export default function NemoHeader() {
  return (
    <div>
      <div className="bg-seafoam text-abyss text-center text-xs font-semibold py-2 px-4">
        Draft preview: placeholder rebrand, not live. The sticker printer store is unchanged.
      </div>
      <header className="bg-abyss text-shell">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/new" className="flex items-center gap-2 font-heading text-xl tracking-wide">
            <Waves className="w-5 h-5 text-seafoam" />
            {BRAND.name}
          </Link>
          <nav className="hidden sm:flex gap-6 text-sm text-drift">
            <a href="#how">How it works</a>
            <a href="#shop">Shop</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a href="#shop" className="rounded-full bg-seafoam text-abyss text-sm font-semibold px-4 py-2">
            Shop
          </a>
        </div>
      </header>
    </div>
  );
}
