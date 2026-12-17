import { PROBLEMS } from '@/data/nextBrand';

export default function NemoProblems() {
  return (
    <section className="bg-shell text-abyss">
      <div className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="font-heading text-3xl text-center">[Why this matters]</h2>
        <div className="grid md:grid-cols-3 gap-6 mt-10">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="rounded-2xl bg-drift p-6">
              <h3 className="font-semibold text-lg">{p.title}</h3>
              <p className="text-tide mt-2">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
