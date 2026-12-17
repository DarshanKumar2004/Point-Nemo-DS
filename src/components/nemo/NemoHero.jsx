import { Moon } from 'lucide-react';
import { HERO } from '@/data/nextBrand';

export default function NemoHero() {
  return (
    <section className="bg-abyss text-shell">
      <div className="max-w-6xl mx-auto px-5 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
        <div className="animate-fade-up">
          <p className="text-seafoam text-sm font-semibold uppercase tracking-widest">{HERO.eyebrow}</p>
          <h1 className="font-heading text-4xl md:text-5xl leading-tight mt-3">{HERO.title}</h1>
          <p className="text-drift text-lg mt-4">{HERO.subtitle}</p>
          <a href="#shop" className="inline-block mt-8 rounded-full bg-seafoam text-abyss font-semibold px-7 py-3">
            {HERO.cta}
          </a>
          <p className="text-drift text-xs mt-4">{HERO.note}</p>
        </div>
        <div className="aspect-square rounded-3xl bg-tide border-2 border-dashed border-seafoam flex flex-col items-center justify-center text-drift">
          <Moon className="w-12 h-12 text-seafoam" />
          <p className="mt-3 text-sm">[Hero product photo or 6s demo loop]</p>
        </div>
      </div>
    </section>
  );
}
