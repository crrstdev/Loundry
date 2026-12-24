import { ArrowUpRight, CheckCircle2, HeartHandshake, ShieldCheck, Target, Truck } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { useTranslation } from '../contexts/LanguageContext';

interface AboutUsPageProps {
  onNavigate: (path: AppRoute) => void;
}

const WHY_ICONS = [Truck, ShieldCheck, CheckCircle2, HeartHandshake];

export function AboutUsPage({ onNavigate }: AboutUsPageProps) {
  const { language, t } = useTranslation();

  return (
    <div className="bg-white">
      {/* Editorial Lavender Header */}
      <section className="bg-[#DCCCF5] py-14 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: language === 'en' ? 'About Us' : 'Tentang Kami' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 animate-fade-up">
              <p className="text-xs font-bold tracking-wide text-[#32143F]/80">{t.about.eyebrow}</p>
              <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-extrabold leading-[1.05] tracking-tight text-[#32143F]">
                {language === 'en' ? (
                  <>
                    About <span className="text-white">PickupMe Laundry</span> Malang City
                  </>
                ) : (
                  <>
                    Tentang <span className="text-white">PickupMe Laundry</span> Malang Kota
                  </>
                )}
              </h1>
              <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
                {t.about.subtitle}
              </p>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md overflow-hidden rounded-[32px] bg-[#F4F1FA] shadow-[0_24px_60px_rgba(50,20,63,0.12)] aspect-[4/3]">
                <OptimizedImage
                  asset={{ ...mediaAssets.clayFoldedDelivery, alt: t.about.clayImageAlt }}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story & Our Mission */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <RevealOnScroll className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-[32px] bg-[#F7F6F8] shadow-sm">
              <OptimizedImage
                asset={{ ...mediaAssets.facilityMachines, alt: t.about.facilityImageAlt }}
                className="h-full w-full object-cover"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-6 space-y-6" delayMs={100}>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
                {t.about.storyEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#32143F]">
                {t.about.storyTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5C3D68]">{t.about.storyBody}</p>
            </div>

            <div className="rounded-3xl bg-[#F7F6F8] p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#32143F]">
                {t.about.missionTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">{t.about.missionBody}</p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Why Choose PickupMe */}
      <section className="bg-[#FFC3A5] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#32143F]/80">
              {t.about.whyEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
              {t.about.whyTitle}
            </h2>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.whyItems.map((item, idx) => {
              const Icon = WHY_ICONS[idx] ?? Truck;
              return (
                <RevealOnScroll key={item.title} delayMs={idx * 70}>
                  <article className="h-full rounded-3xl bg-white p-6 shadow-sm">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-extrabold text-[#32143F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">{item.desc}</p>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Commitment */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <RevealOnScroll className="lg:col-span-6 order-2 lg:order-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
              {t.about.commitmentEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
              {t.about.commitmentTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C3D68]">
              {t.about.commitmentBody}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="/booking"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/booking');
                }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
              >
                <span>{t.about.cta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/services');
                }}
                className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#EFE8FC] px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#DCCCF5]"
              >
                <span>{language === 'en' ? 'View Services' : 'Lihat Layanan'}</span>
              </a>
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-6 order-1 lg:order-2" delayMs={100}>
            <div className="aspect-[4/3] overflow-hidden rounded-[32px] bg-[#F7F6F8] shadow-sm">
              <OptimizedImage
                asset={{ ...mediaAssets.courierTeam, alt: t.about.courierImageAlt }}
                className="h-full w-full object-cover"
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
