import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  MapPin,
  MessageCircle,
  RotateCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { FaqSection } from '../components/FaqSection';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { ServiceIcon } from '../components/ServiceIcon';
import { laundryPricing } from '../config/pricingConfig';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { BLOG_ARTICLES, getBlogPath } from '../data/blogArticles';
import { trackSafeEvent } from '../utils/analytics';
import { MALANG_KOTA_DISTRICTS } from '../utils/areaValidation';
import { formatIdr } from '../utils/pricingCalculator';

interface HomePageProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
  onNavigateBlog: (slug: string) => void;
}

const FEATURED_SERVICES = [
  laundryPricing.kiloan,
  laundryPricing.washIron,
  laundryPricing.bedCover,
];

const WHY_ICONS = [ShieldCheck, MapPin, Zap];

const DISTRICT_HIGHLIGHTS: Record<string, string> = {
  Klojen: 'Ijen, Rampal Celaket, Kauman, Kasin, Oro-Oro Dowo',
  Blimbing: 'Arjosari, Purwantoro, Pandanwangi, Bunulrejo, Polowijen',
  Lowokwaru: 'Soekarno-Hatta, Dinoyo, Sumbersari, Mojolangu, Merjosari',
  Sukun: 'Bandungrejosari, Karangbesuki, Pisangcandi, Bandulan, Gadang',
  Kedungkandang: 'Sawojajar, Madyopuro, Buring, Lesanpuro, Arjowinangun',
};

export function HomePage({ onNavigate, onNavigateBlog }: HomePageProps) {
  const { language, t } = useTranslation();

  const heroMiniSteps = [
    { num: '01', label: t.hero.miniStep1 },
    { num: '02', label: t.hero.miniStep2 },
    { num: '03', label: t.hero.miniStep3 },
  ];

  const waHref = `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(
    t.whatsappMessages.floatingPrefill
  )}`;

  const latestArticles = [...BLOG_ARTICLES]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: AppRoute,
    options?: { hash?: string; query?: string }
  ) => {
    e.preventDefault();
    onNavigate(path, options);
  };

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

              <h1 className="mt-4 font-display text-[2.1rem] sm:text-[2.85rem] lg:text-[3.35rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#32143F]">
                {language === 'en' ? (
                  <>
                    Convenient Doorstep Laundry Pickup &amp; Delivery in{' '}
                    <span className="text-white">Malang City</span>
                  </>
                ) : (
                  <>
                    Jasa Laundry Praktis dengan Layanan Antar Jemput di{' '}
                    <span className="text-white">Malang Kota</span>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-lg text-base sm:text-[17px] leading-relaxed text-[#32143F]/85 font-medium">
                {language === 'en'
                  ? 'PickupMe Laundry makes everyday laundry effortless across Malang City. Book online, let our courier collect from your door, and receive freshly washed clothes neatly packed via WhatsApp confirmation.'
                  : 'Hidup terlalu singkat untuk urusan cucian. PickupMe Laundry melayani cuci kiloan, cuci setrika, bed cover, dan sprei dengan sistem jemput-antar langsung ke depan pintumu di seluruh wilayah Malang Kota. Pesan praktis lewat WhatsApp 0812-9996-1712.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="/booking"
                  onClick={(e) => {
                    trackSafeEvent('booking_click', { location: 'hero' });
                    handleLink(e, '/booking');
                  }}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_28px_rgba(50,20,63,0.22)] transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCCCF5]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="/layanan"
                  onClick={(e) => handleLink(e, '/layanan')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-1.5 px-3 py-3 text-sm font-bold text-[#32143F] hover:text-[#4e2163] transition-colors whitespace-nowrap underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
                >
                  <span>{t.hero.ctaSecondary}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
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
                  <a
                    href="/harga"
                    onClick={(e) => handleLink(e, '/harga')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#32143F] shadow-sm hover:bg-[#EFE8FC] transition-colors whitespace-nowrap"
                  >
                    <span>{t.hero.miniCta}</span>
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                  </a>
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

      {/* 3. CARA PEMESANAN LAUNDRY */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              {t.howItWorks.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight text-[#32143F]">
              {language === 'en' ? 'How to Book Laundry Pickup' : 'Cara Pemesanan Laundry'}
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

          <div className="mt-10 text-center">
            <a
              href="/how-it-works"
              onClick={(e) => handleLink(e, '/how-it-works')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#32143F] underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F]"
            >
              <span>
                {language === 'en'
                  ? 'See pickup schedule & full process'
                  : 'Lihat detail alur & jadwal penjemputan'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. LAYANAN LAUNDRY KAMI (Peach accent band) */}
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
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.06] tracking-tight text-[#32143F]">
                {language === 'en' ? 'Our Laundry Services' : 'Layanan Laundry Kami'}
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
                {t.home.featuredSubtitle}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {FEATURED_SERVICES.map((service) => {
                  const localized = t.services[service.id];
                  const unitText = service.unit === 'kg' ? t.common.perKg : t.common.perItem;
                  const detailRoute: AppRoute =
                    service.id === 'laundry-kiloan'
                      ? '/laundry-kiloan'
                      : service.id === 'cuci-dan-setrika'
                      ? '/cuci-setrika'
                      : '/laundry-bed-cover-sprei';
                  return (
                    <a
                      key={service.id}
                      href={detailRoute}
                      onClick={(e) => handleLink(e, detailRoute)}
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
                    </a>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="/layanan"
                  onClick={(e) => handleLink(e, '/layanan')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
                >
                  <span>{t.home.featuredCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/harga"
                  onClick={(e) => handleLink(e, '/harga')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC]"
                >
                  {language === 'en' ? 'Pricing Table' : 'Tabel Harga'}
                </a>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 5. MENGAPA MEMILIH PICKUPME LAUNDRY? */}
      <section className="bg-[#F7F6F8] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'Why Choose PickupMe Laundry?'
                : 'Mengapa Memilih PickupMe Laundry?'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5C3D68]">
              {language === 'en'
                ? 'Designed for students, professionals, and households across Malang City who value clarity and hygiene.'
                : 'Dirancang untuk mahasiswa, pekerja, dan keluarga di Malang Kota yang mengutamakan kebersihan dan kejelasan biaya.'}
            </p>
          </RevealOnScroll>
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

      {/* 6. WILAYAH LAYANAN MALANG KOTA */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="max-w-2xl">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              {language === 'en'
                ? 'Local Coverage · East Java'
                : 'Cakupan Area · Jawa Timur'}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'Service Area in Malang City'
                : 'Wilayah Layanan Malang Kota'}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5C3D68]">
              {language === 'en'
                ? 'We focus exclusively on five administrative districts within Malang City with flat Rp10.000 round-trip pickup & delivery plus Rp2.500 service fee.'
                : 'Layanan antar jemput PickupMe Laundry khusus menjangkau lima kecamatan administratif di Malang Kota dengan biaya tetap Pickup & Delivery Rp10.000 PP dan Biaya Layanan Rp2.500 per transaksi.'}
            </p>
          </RevealOnScroll>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MALANG_KOTA_DISTRICTS.map((district) => (
              <div
                key={district}
                className="rounded-2xl border border-[#32143F]/10 bg-[#F7F6F8] p-4"
              >
                <p className="font-display text-base font-extrabold text-[#32143F] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#5C3D68]" aria-hidden="true" />
                  <span>{district}</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C3D68]">
                  {DISTRICT_HIGHLIGHTS[district]}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-sm font-bold text-[#32143F]">
            <a
              href="/how-it-works#pickup-area"
              onClick={(e) => handleLink(e, '/how-it-works', { hash: 'pickup-area' })}
              className="underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F]"
            >
              {language === 'en'
                ? 'View interactive Malang City map'
                : 'Lihat peta area layanan Malang Kota'}
            </a>
            <a
              href="/kontak"
              onClick={(e) => handleLink(e, '/kontak')}
              className="underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F]"
            >
              {language === 'en' ? 'Contact our team' : 'Hubungi admin PickupMe Laundry'}
            </a>
          </div>
        </div>
      </section>

      {/* 7. PERTANYAAN UMUM (FAQ) */}
      <FaqSection />

      {/* 8. ARTIKEL & TIPS TERBARU */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
                {language === 'en' ? 'Garment Care Blog' : 'Blog Perawatan Pakaian'}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#32143F]">
                {language === 'en'
                  ? 'Laundry & Fabric Care Guides'
                  : 'Panduan & Tips Laundry Terbaru'}
              </h2>
            </div>
            <a
              href="/blog"
              onClick={(e) => handleLink(e, '/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#32143F] underline underline-offset-4 decoration-[#32143F]/30 hover:decoration-[#32143F] whitespace-nowrap"
            >
              <span>{language === 'en' ? 'View all articles' : 'Lihat semua artikel'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {latestArticles.map((article) => {
              const content = article[language];
              const asset = mediaAssets[article.imageKey];
              const href = getBlogPath(article.slug);
              return (
                <article
                  key={article.slug}
                  className="flex h-full flex-col overflow-hidden rounded-[24px] border border-[#32143F]/8 bg-[#F7F6F8] hover:border-[#32143F]/20 transition-colors"
                >
                  <a
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateBlog(article.slug);
                    }}
                    className="block aspect-[16/10] w-full overflow-hidden bg-[#EFE8FC]"
                  >
                    <OptimizedImage
                      asset={{ ...asset, alt: content.imageAlt }}
                      className="h-full w-full object-cover"
                    />
                  </a>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-bold text-[#5C3D68]">{content.category}</p>
                    <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-[#32143F]">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlog(article.slug);
                        }}
                        className="hover:underline underline-offset-2"
                      >
                        {content.title}
                      </a>
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5C3D68]">
                      {content.excerpt}
                    </p>
                    <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-[#5C3D68]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <time dateTime={article.publishedAt}>{article.publishedAt}</time>
                      </span>
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateBlog(article.slug);
                        }}
                        className="font-bold text-[#32143F]"
                      >
                        {language === 'en' ? 'Read →' : 'Baca →'}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. PESAN LAUNDRY SEKARANG CTA */}
      <section className="bg-white pb-20 pt-4 lg:pb-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <RevealOnScroll>
            <div className="rounded-[36px] bg-[#DCCCF5] px-6 py-12 sm:px-12 sm:py-14 text-center shadow-[0_24px_60px_rgba(50,20,63,0.08)]">
              <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
                {t.home.pricingBannerEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
                {language === 'en' ? 'Book Your Laundry Now' : 'Pesan Laundry Sekarang'}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
                {t.home.pricingBannerSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="/harga"
                  onClick={(e) => handleLink(e, '/harga')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-8 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
                >
                  <span>{t.home.pricingBannerCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSafeEvent('whatsapp_click', { location: 'home_banner' })}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{language === 'en' ? 'Chat WhatsApp 0812-9996-1712' : 'WhatsApp 0812-9996-1712'}</span>
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
