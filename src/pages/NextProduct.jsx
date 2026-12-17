import { useEffect } from 'react';
import NemoHeader from '@/components/nemo/NemoHeader';
import NemoHero from '@/components/nemo/NemoHero';
import NemoProblems from '@/components/nemo/NemoProblems';
import NemoSteps from '@/components/nemo/NemoSteps';
import NemoSlots from '@/components/nemo/NemoSlots';
import NemoTrust from '@/components/nemo/NemoTrust';
import NemoFaq from '@/components/nemo/NemoFaq';
import NemoFooter from '@/components/nemo/NemoFooter';

// REBRAND DRAFT: placeholder landing page for the next product. Not linked from the live store.
export default function NextProduct() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'Point Nemo | Draft rebrand preview';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => {
      document.title = prev;
      robots.remove();
    };
  }, []);

  return (
    <div className="min-h-screen bg-shell font-body">
      <NemoHeader />
      <NemoHero />
      <NemoProblems />
      <NemoSteps />
      <NemoSlots />
      <NemoTrust />
      <NemoFaq />
      <NemoFooter />
    </div>
  );
}
