import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  MessageCircle,
  RotateCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { mediaAssets } from '../assets/media';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { ServiceIcon } from '../components/ServiceIcon';
import { laundryPricing } from '../config/pricingConfig';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { formatIdr } from '../utils/pricingCalculator';

interface HomePageProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

const FEATURED_SERVICES = [
  laundryPricing.kiloan,
  laundryPricing.washIron,
  laundryPricing.bedCover,
];

const WHY_ICONS = [ShieldCheck, MapPin, Zap];

export function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useTranslation();

  const heroMiniSteps = [
    { num: '01', label: t.hero.miniStep1 },
    { num: '02', label: t.hero.miniStep2 },
    { num: '03', label: t.hero.miniStep3 },
  ];

  const waHref = `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(
    t.whatsappMessages.floatingPrefill
  )}`;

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
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_28px_rgba(50,20,63,0.22)] transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCCCF5]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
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
                    onClick={() => onNavigate('/pricing')}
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

      {/* 3. RINGKASAN TIGA LANGKAH LAYANAN */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              {t.howItWorks.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.05] tracking-tight text-[#32143F]">
              {t.howItWorks.titleLine1} {t.howItWorks.titleLine2}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#5C3D68]">
              {t.howItWorks.subtitle}
            </p>
          </RevealOnScroll>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {t.howItWorks.steps.map((step, index) => (
              <RevealOnScroll key={step.number} delayMs={index * 90}>
                <div className="border-t border-[#32143F]/15 pt-6">
                  <p className="font-display text-5xl font-extrabold leading-none tracking-tight text-[#DCCCF5] tabular-nums">
                    {step.number}
                  </p>
                  <h3 className="mt-4 font-display text-sm font-extrabold tracking-wider text-[#32143F]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">
                    {step.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 4. RINGKASAN LAYANAN UNGGULAN (Peach accent band — concise overview, links to /services) */}
      <section className="bg-[#FFC3A5] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <RevealOnScroll className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[330px] aspect-square flex items-center justify-center">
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
                {t.home.featuredEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.05] tracking-tight text-[#32143F]">
                {t.home.featuredTitle}
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
                {t.home.featuredSubtitle}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {FEATURED_SERVICES.map((service) => {
                  const localized = t.services[service.id];
                  const unitText = service.unit === 'kg' ? t.common.perKg : t.common.perItem;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => onNavigate('/booking', { query: `service=${service.id}` })}
                      className="flex flex-col items-start rounded-3xl bg-white p-5 text-left shadow-sm transition-transform duration-150 hover:-translate-y-1"
                    >
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                        <ServiceIcon icon={service.icon} className="h-5 w-5" />
                      </span>
                      <span className="mt-4 font-display text-base font-extrabold text-[#32143F]">
                        {localized.name}
                      </span>
                      {service.price !== null && (
                        <span className="mt-1 text-xs font-bold text-[#5C3D68] tabular-nums">
                          {formatIdr(service.price)}/{unitText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
                >
                  <span>{t.home.featuredCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 5. HIGHLIGHT KEUNGGULAN PICKUPME */}
      <section className="bg-[#F7F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.home.whyCards.map((card, idx) => {
              const Icon = WHY_ICONS[idx] ?? ShieldCheck;
              return (
                <RevealOnScroll key={card.title} delayMs={idx * 80}>
                  <article className="h-full rounded-[28px] bg-white p-6 shadow-sm border border-[#32143F]/5">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-extrabold text-[#32143F]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">{card.desc}</p>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CTA MENUJU HALAMAN HARGA & WHATSAPP */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <RevealOnScroll>
            <div className="rounded-[36px] bg-[#DCCCF5] px-6 py-12 sm:px-12 sm:py-14 text-center shadow-[0_24px_60px_rgba(50,20,63,0.08)]">
              <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
                {t.home.pricingBannerEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
                {t.home.pricingBannerTitle}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
                {t.home.pricingBannerSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-8 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
                >
                  <span>{t.home.pricingBannerCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.home.pricingBannerWaCta}</span>
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
