import { SLOTS } from '@/data/nextBrand';

// Placeholder product slots. Buttons do nothing until a real Wix product id is wired in.
export default function NemoSlots() {
  return (
    <section id="shop" className="bg-shell text-abyss">
      <div className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="font-heading text-3xl text-center">[Choose your bundle]</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {SLOTS.map((s) => (
            <div key={s.id} className="rounded-2xl border-2 border-dashed border-tide bg-shell p-6 flex flex-col">
              <span className="text-xs uppercase tracking-widest text-tide">{s.label}</span>
              {s.badge && <span className="self-start mt-2 rounded-full bg-seafoam text-xs font-semibold px-3 py-1">{s.badge}</span>}
              <div className="aspect-video rounded-xl bg-drift mt-4 flex items-center justify-center text-sm text-tide">[Photo]</div>
              <h3 className="font-semibold text-lg mt-4">{s.name}</h3>
              <p className="mt-1">
                <span className="text-xl font-bold">{s.price}</span>
                {s.compareAt && <span className="ml-2 line-through text-tide">{s.compareAt}</span>}
              </p>
              <button type="button" disabled className="mt-auto pt-4">
                <span className="block rounded-full bg-abyss text-shell py-3 opacity-60">Add to cart (placeholder)</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
