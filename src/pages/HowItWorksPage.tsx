import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { PickupAreaSection } from '../components/PickupAreaSection';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { useTranslation } from '../contexts/LanguageContext';

interface HowItWorksPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  const { language, t } = useTranslation();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white">
      {/* Lavender Editorial Header */}
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: language === 'en' ? 'How It Works' : 'Cara Kerja' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />
          <div className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
              {t.howItWorks.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.06] tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'How Laundry Pickup & Delivery Works'
                : 'Cara Pesan Laundry Antar Jemput Malang Kota'}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
              {t.howItWorks.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="/booking"
                onClick={(e) => handleLink(e, '/booking')}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
              >
                <span>{t.howItWorks.ctaPrimary}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/pricing"
                onClick={(e) => handleLink(e, '/pricing')}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold text-[#32143F] hover:bg-[#EFE8FC] transition-colors"
              >
                <span>{t.howItWorks.ctaSecondary}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Detailed Steps */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {t.howItWorks.steps.map((step, index) => (
              <RevealOnScroll key={step.number} delayMs={index * 90}>
                <article className="h-full rounded-[32px] bg-[#F7F6F8] p-7 sm:p-8 border border-[#32143F]/6">
                  <p className="font-display text-6xl font-extrabold leading-none tracking-tight text-[#DCCCF5] tabular-nums">
                    {step.number}
                  </p>
                  <h2 className="mt-5 font-display text-base font-extrabold tracking-wider text-[#32143F]">
                    {step.title}
                  </h2>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68]">
                    {step.description}
                  </p>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Malang Kota Interactive OpenStreetMap Area */}
      <PickupAreaSection />
    </div>
  );
}
