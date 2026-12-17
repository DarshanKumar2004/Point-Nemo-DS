import { ShieldCheck, Star, Truck } from 'lucide-react';

const ITEMS = [
  { icon: Star, title: '[Reviews]', body: '[Real customer reviews go here after launch. No made-up reviews.]' },
  { icon: ShieldCheck, title: '30-day guarantee', body: '[Confirm wording against the refund policy page.]' },
  { icon: Truck, title: 'Free tracked shipping', body: '[Processing + delivery time from the supplier.]' },
];

export default function NemoTrust() {
  return (
    <section className="bg-drift text-abyss">
      <div className="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-3 gap-6">
        {ITEMS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex gap-4">
            <Icon className="w-7 h-7 text-tide shrink-0" />
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-tide text-sm mt-1">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
