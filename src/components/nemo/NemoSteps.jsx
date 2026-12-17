import { STEPS } from '@/data/nextBrand';

export default function NemoSteps() {
  return (
    <section id="how" className="bg-tide text-shell">
      <div className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="font-heading text-3xl text-center">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {STEPS.map((s, i) => (
            <div key={s.title} className="text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-seafoam text-abyss font-bold flex items-center justify-center">
                {i + 1}
              </div>
              <h3 className="font-semibold mt-4">{s.title}</h3>
              <p className="text-drift mt-1">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
