import { FAQS } from '@/data/nextBrand';

export default function NemoFaq() {
  return (
    <section id="faq" className="bg-shell text-abyss">
      <div className="max-w-3xl mx-auto px-5 py-16">
        <h2 className="font-heading text-3xl text-center">Questions</h2>
        <div className="mt-8 divide-y divide-drift">
          {FAQS.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="font-semibold cursor-pointer">{f.q}</summary>
              <p className="text-tide mt-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
