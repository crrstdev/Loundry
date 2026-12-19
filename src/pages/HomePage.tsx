import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock,
  RotateCw,
} from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { BookingSection } from '../components/BookingSection';
import { FaqSection } from '../components/FaqSection';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { PickupAreaSection } from '../components/PickupAreaSection';
import { CalculatorSelection, PricingCalculator } from '../components/PricingCalculator';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { ServiceIcon } from '../components/ServiceIcon';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { formatIdr } from '../utils/pricingCalculator';

interface HomePageProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useTranslation();
  const [openServiceId, setOpenServiceId] = useState<string>(siteConfig.services[0].id);
  const [bookingPrefill, setBookingPrefill] = useState<CalculatorSelection>({
    serviceId: siteConfig.services[0].id,
    estimatedWeight: `${siteConfig.services[0].defaultUnits} ${siteConfig.services[0].unitLabel}`,
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookFromCalculator = (selection: CalculatorSelection) => {
    setBookingPrefill(selection);
    scrollToSection('booking-form');
  };

  const handleBookFromService = (serviceId: string, defaultUnits: number, unitLabel: string) => {
    setBookingPrefill({
      serviceId,
      estimatedWeight: `${defaultUnits} ${unitLabel}`,
    });
    scrollToSection('booking-form');
  };

  const heroMiniSteps = [
    { num: '01', label: t.hero.miniStep1 },
    { num: '02', label: t.hero.miniStep2 },
    { num: '03', label: t.hero.miniStep3 },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#DCCCF5] overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-8 pb-14 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 animate-fade-up">
              <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
                {t.hero.eyebrow}
              </p>

              <h1 className="mt-5 font-display text-[2.75rem] sm:text-[3.75rem] lg:text-[4.35rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#32143F]">
                {t.hero.headlineBefore}{' '}
                <span className="text-white">{t.hero.headlineHighlight}</span>
              </h1>

              <p className="mt-6 max-w-md text-base sm:text-[17px] leading-relaxed text-[#32143F]/85 font-medium">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('booking-form')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_28px_rgba(50,20,63,0.22)] transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCCCF5]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('our-services')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-1.5 px-3 py-3 text-sm font-bold text-[#32143F] hover:text-[#4e2163] transition-colors whitespace-nowrap underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
                >
                  <span>{t.hero.ctaSecondary}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Column: Circular White Frame + Floating 3D Clay Washing Machine */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-white/55 bg-white/15"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-4 sm:inset-5 rounded-full bg-white shadow-[0_28px_64px_rgba(50,20,63,0.12)]"
                />

                <span
                  aria-hidden="true"
                  className="absolute bottom-14 left-5 h-5 w-5 rounded-full bg-[#66BDEB]/70 blur-[0.5px]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-20 left-3 h-3.5 w-3.5 rounded-full bg-[#FFC3A5]"
                />

                <div className="relative z-10 w-[80%] h-[80%] flex items-center justify-center animate-float-gentle">
                  <OptimizedImage
                    asset={{ ...mediaAssets.clayWashingMachine, alt: t.hero.clayImageAlt }}
                    priority
                    className="h-full w-full object-contain rounded-full mix-blend-multiply"
                  />
                </div>

                <div className="absolute right-1 top-3 sm:right-2 sm:top-5 z-20 flex h-[96px] w-[96px] sm:h-[108px] sm:w-[108px] flex-col items-center justify-center rounded-full bg-[#32143F] p-2 text-center text-white shadow-[0_14px_30px_rgba(50,20,63,0.28)] animate-float-badge">
                  <span className="font-display text-xs sm:text-sm font-extrabold leading-tight">
                    {t.hero.badgeLine1}
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold leading-tight text-[#DCCCF5]">
                    {t.hero.badgeLine2}
                  </span>
                  <span className="mt-0.5 text-[9px] sm:text-[10px] font-bold text-[#FFC3A5]">
                    {t.hero.badgeLine3}
                  </span>
                </div>
              </div>

              <div className="mt-5 w-full max-w-[440px]">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-sm sm:text-base font-extrabold text-[#32143F]">
                    {t.hero.miniTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSection('pricing')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#32143F] shadow-sm hover:bg-[#EFE8FC] transition-colors whitespace-nowrap"
                  >
                    <span>{t.hero.miniCta}</span>
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 h-1 w-full rounded-full bg-white/60 overflow-hidden">
                  <div className="h-full w-1/3 rounded-full bg-[#32143F]" />
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-[#32143F]/80">
                  {heroMiniSteps.map((step) => (
                    <span key={step.num} className="inline-flex items-center gap-1">
                      <span className="font-extrabold tabular-nums text-[#32143F]">{step.num}</span>
                      <span className="hidden sm:inline">{step.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICE HIGHLIGHT BAR */}
      <section aria-label={t.highlights.ariaLabel} className="bg-white border-b border-[#32143F]/10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-center text-xs sm:text-sm font-bold text-[#32143F]">
            <div className="inline-flex items-center justify-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#32143F]" strokeWidth={2.5} aria-hidden="true" />
              <span>{t.highlights.item1}</span>
            </div>
            <div className="inline-flex items-center justify-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#32143F]" strokeWidth={2.5} aria-hidden="true" />
              <span>{t.highlights.item2}</span>
            </div>
            <div className="inline-flex items-center justify-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#32143F]" strokeWidth={2.5} aria-hidden="true" />
              <span>{t.highlights.item3}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-20 lg:py-28 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              {t.howItWorks.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.04] tracking-tight text-[#32143F]">
              {t.howItWorks.titleLine1}
              <br />
              {t.howItWorks.titleLine2}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#5C3D68]">
              {t.howItWorks.subtitle}
            </p>
          </RevealOnScroll>

          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {t.howItWorks.steps.map((step, index) => (
              <RevealOnScroll key={step.number} delayMs={index * 100}>
                <div className="border-t border-[#32143F]/15 pt-7">
                  <p className="font-display text-5xl sm:text-6xl font-extrabold leading-none tracking-tight text-[#DCCCF5] tabular-nums">
                    {step.number}
                  </p>
                  <h3 className="mt-5 font-display text-sm font-extrabold tracking-wider text-[#32143F]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68]">
                    {step.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUR SERVICES (7 localized services) */}
      <section id="our-services" className="bg-[#FFC3A5] py-20 lg:py-28 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <RevealOnScroll className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[390px] aspect-square flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#FFE8DB] shadow-[0_24px_56px_rgba(50,20,63,0.08)]"
                />
                <div className="relative z-10 w-[86%] h-[86%] overflow-hidden rounded-full animate-float-gentle">
                  <OptimizedImage
                    asset={{ ...mediaAssets.clayDetergentBasket, alt: t.servicesSection.clayImageAlt }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll className="lg:col-span-7" delayMs={100}>
              <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
                {t.servicesSection.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.03] tracking-tight text-[#32143F]">
                {t.servicesSection.titleLine1}
                <br />
                {t.servicesSection.titleLine2}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
                {t.servicesSection.subtitle}
              </p>

              <div className="mt-8 divide-y divide-[#32143F]/15 border-t border-b border-[#32143F]/15">
                {siteConfig.services.map((service) => {
                  const isOpen = openServiceId === service.id;
                  const localized = t.services[service.id];
                  const unitText = service.unitLabel === 'kg' ? t.common.perKg : t.common.perItem;
                  return (
                    <div key={service.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`service-panel-${service.id}`}
                        onClick={() => setOpenServiceId(isOpen ? '' : service.id)}
                        className="flex w-full items-center justify-between gap-4 py-4 text-left text-[#32143F] hover:text-[#4e2163] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
                      >
                        <span className="inline-flex items-center gap-3">
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-90 text-[#32143F]' : 'text-[#32143F]/65'
                            }`}
                            aria-hidden="true"
                          />
                          <ServiceIcon icon={service.icon} className="h-4 w-4 shrink-0 text-[#32143F]/80" />
                          <span className="font-display text-base sm:text-lg font-bold">
                            {localized.name}
                          </span>
                        </span>
                        <span className="text-xs sm:text-sm font-bold tabular-nums text-[#32143F]/85 whitespace-nowrap">
                          {formatIdr(service.pricePerUnit)} / {unitText}
                        </span>
                      </button>

                      <div
                        id={`service-panel-${service.id}`}
                        data-open={isOpen}
                        className="accordion-panel"
                      >
                        <div className="accordion-inner">
                          <div className="pb-5 pl-7 pr-2 space-y-3">
                            <p className="text-sm leading-relaxed text-[#32143F]/85">
                              {localized.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-[#32143F]">
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                {t.servicesSection.estimatePrefix} {localized.turnaround}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{localized.highlights.join(' · ')}</span>
                            </div>
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleBookFromService(
                                    service.id,
                                    service.defaultUnits,
                                    unitText
                                  )
                                }
                                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-colors"
                              >
                                <span>
                                  {t.servicesSection.bookPrefix} {localized.name}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('/about-us')}
                  className="text-xs font-bold text-[#32143F] underline underline-offset-4 hover:text-[#4e2163]"
                >
                  {t.servicesSection.aboutLink}
                </button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 5. SMART PRICING CALCULATOR */}
      <PricingCalculator onBookEstimate={handleBookFromCalculator} />

      {/* 6. PICKUP & DELIVERY AREA */}
      <PickupAreaSection />

      {/* 7. INTERACTIVE BOOKING SYSTEM */}
      <BookingSection
        initialServiceId={bookingPrefill.serviceId}
        initialWeight={bookingPrefill.estimatedWeight}
      />

      {/* 8. FAQ ACCORDION */}
      <FaqSection />
    </div>
  );
}
