import { ArrowRight, ArrowUpRight, Clock, MessageCircle } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { ServiceIcon } from '../components/ServiceIcon';
import { additionalFees, orderedLaundryServices, type ServiceId } from '../config/pricingConfig';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { trackSafeEvent } from '../utils/analytics';
import { formatIdr } from '../utils/pricingCalculator';
import { buildServiceInquiryWhatsAppUrl } from '../utils/whatsappBooking';

interface ServicesPageProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

const SERVICE_AUDIENCE: Record<ServiceId, { id: string; en: string }> = {
  'laundry-kiloan': {
    id: 'Cocok untuk mahasiswa kos, pakaian harian rumah, kaos, dan kebutuhan mingguan.',
    en: 'Great for students, everyday home outfits, tees, and weekly family loads.',
  },
  'laundry-express': {
    id: 'Sedang disiapkan untuk kebutuhan pencucian mendesak di Malang Kota.',
    en: 'In preparation for urgent turnaround requests in Malang City.',
  },
  'cuci-dan-setrika': {
    id: 'Cocok untuk pekerja kantoran, seragam kuliah, kemeja, dan pakaian siap pakai.',
    en: 'Ideal for office workers, campus outfits, dress shirts, and ready-to-wear clothes.',
  },
  'bed-cover': {
    id: 'Cocok untuk rumah tangga, kos, atau penginapan kecil yang butuh cuci bed cover higienis.',
    en: 'Ideal for households and boarding houses needing thorough bed cover care.',
  },
  sprei: {
    id: 'Cocok untuk menjaga kebersihan sprei, sarung bantal, dan selimut tipis setiap 1–2 minggu.',
    en: 'Great for keeping bedsheets and pillowcases fresh every 1–2 weeks.',
  },
  'laundry-satuan': {
    id: 'Sedang disiapkan untuk perawatan khusus per potong seperti jas atau gaun.',
    en: 'In preparation for piece-by-piece care on suits, blazers, and delicate wear.',
  },
  'setrika-saja': {
    id: 'Cocok bila pakaian sudah dicuci sendiri tetapi butuh dirapikan dengan setrika uap.',
    en: 'Perfect when clean dry clothes just need crisp steam pressing.',
  },
};

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const { language, t, formatText } = useTranslation();

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: AppRoute,
    options?: { hash?: string; query?: string }
  ) => {
    e.preventDefault();
    onNavigate(path, options);
  };

  return (
    <div className="bg-white">
      {/* Lavender Editorial Header */}
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <Breadcrumbs
              items={[
                { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
                { label: language === 'en' ? 'Services' : 'Layanan' },
              ]}
              onNavigate={onNavigate}
              tone="onLavender"
            />
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
              {t.servicesSection.eyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.04] tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'Laundry Services in Malang City'
                : 'Layanan Laundry Antar Jemput di Malang Kota'}
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
              {t.servicesSection.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="/harga"
                onClick={(e) => handleLink(e, '/harga')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
              >
                <span>{t.servicesSection.viewPricingBtn}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/booking"
                onClick={(e) => handleLink(e, '/booking')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC]"
              >
                <span>{language === 'en' ? 'Book Pickup' : 'Pesan Penjemputan'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[300px] aspect-square flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-white/75 shadow-[0_24px_56px_rgba(50,20,63,0.1)]"
              />
              <div className="relative z-10 w-[86%] h-[86%] overflow-hidden rounded-full animate-float-gentle">
                <OptimizedImage
                  asset={{ ...mediaAssets.clayDetergentBasket, alt: t.servicesSection.clayImageAlt }}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Service Catalog Grid */}
      <section className="py-16 lg:py-24 bg-[#F7F6F8]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {orderedLaundryServices.map((service, index) => {
              const localized = t.services[service.id];
              const numberLabel = String(index + 1).padStart(2, '0');
              const unitText = service.unit === 'kg' ? t.common.perKg : t.common.perItem;
              const waUrl = buildServiceInquiryWhatsAppUrl(
                localized.name,
                siteConfig.whatsapp.number,
                language
              );

              return (
                <RevealOnScroll key={service.id} delayMs={Math.min(index * 60, 240)}>
                  <article
                    className={`flex h-full flex-col rounded-[28px] bg-white p-6 shadow-[0_12px_36px_rgba(50,20,63,0.05)] border transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(50,20,63,0.09)] ${
                      service.available ? 'border-[#32143F]/5' : 'border-amber-200/80 bg-[#FFFCF7]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCCCF5]/75 text-[#32143F]">
                        <ServiceIcon icon={service.icon} className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="font-display text-xs font-extrabold tabular-nums text-[#5C3D68]">
                          {numberLabel}
                        </span>
                        {service.available ? (
                          <span className="rounded-full bg-[#E8F8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#14653A]">
                            {t.common.available}
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-300/70">
                            {t.common.comingSoon}
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="mt-5 font-display text-xl font-extrabold text-[#32143F]">
                      {localized.name}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">
                      {localized.description}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-[#32143F]/80 bg-[#F7F6F8] rounded-xl p-3 flex-1">
                      <strong className="font-bold">
                        {language === 'en' ? 'Best for: ' : 'Cocok untuk: '}
                      </strong>
                      {SERVICE_AUDIENCE[service.id][language]}
                    </p>

                    <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#5C3D68]">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{localized.turnaround}</span>
                    </div>

                    <div className="mt-5 border-t border-[#32143F]/10 pt-4">
                      {service.available && service.price !== null ? (
                        <p className="font-display text-2xl font-extrabold text-[#32143F] tabular-nums">
                          {service.id === 'laundry-kiloan' && (
                            <span className="mr-1.5 text-xs font-bold text-[#5C3D68] align-middle">
                              {t.common.startingFrom}
                            </span>
                          )}{' '}
                          {formatIdr(service.price)}
                          <span className="text-sm font-bold text-[#5C3D68]">/{unitText}</span>
                        </p>
                      ) : (
                        <p className="text-xs font-bold text-amber-800">
                          {t.common.notAvailableYet}
                        </p>
                      )}

                      <div className="mt-4 flex flex-col gap-2">
                        {service.available ? (
                          <a
                            href={`/booking?service=${service.id}`}
                            onClick={(e) => {
                              trackSafeEvent('booking_click', {
                                location: 'services_card',
                                service: service.id,
                              });
                              handleLink(e, '/booking', { query: `service=${service.id}` });
                            }}
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-colors"
                          >
                            <span>{t.servicesSection.orderBtn}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center rounded-full bg-slate-200 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-500"
                          >
                            {t.servicesSection.comingSoonBtn}
                          </button>
                        )}

                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackSafeEvent('whatsapp_click', {
                              location: 'services_card',
                              service: service.id,
                            })
                          }
                          className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#EFE8FC] px-5 py-2 text-xs font-bold text-[#32143F] hover:bg-[#DCCCF5] transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.servicesSection.askWaBtn}</span>
                        </a>

                        {service.available && (
                          <a
                            href={
                              service.id === 'laundry-kiloan'
                                ? '/laundry-kiloan'
                                : service.id === 'cuci-dan-setrika' || service.id === 'setrika-saja'
                                ? '/cuci-setrika'
                                : '/laundry-bed-cover-sprei'
                            }
                            onClick={(e) =>
                              handleLink(
                                e,
                                service.id === 'laundry-kiloan'
                                  ? '/laundry-kiloan'
                                  : service.id === 'cuci-dan-setrika' || service.id === 'setrika-saja'
                                  ? '/cuci-setrika'
                                  : '/laundry-bed-cover-sprei'
                              )
                            }
                            className="inline-flex items-center justify-center gap-1 pt-1 text-xs font-bold text-[#32143F]/80 underline underline-offset-4 decoration-[#32143F]/25 hover:text-[#32143F] hover:decoration-[#32143F]"
                          >
                            <span>{language === 'en' ? 'Service details' : 'Lihat detail layanan'}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Transparent Fee Notice */}
          <div className="mt-12 rounded-[28px] bg-[#FFC3A5]/40 border border-[#FFC3A5] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl text-sm leading-relaxed text-[#32143F]">
              <p className="font-bold">{t.servicesSection.feeNoticeTitle}</p>
              <p className="mt-1">
                {formatText(t.servicesSection.feeNoticeText, {
                  pickup: formatIdr(additionalFees.pickupDelivery),
                  service: formatIdr(additionalFees.serviceFee),
                })}
              </p>
            </div>
            <a
              href="/harga"
              onClick={(e) => handleLink(e, '/harga')}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] whitespace-nowrap"
            >
              <span>{t.servicesSection.viewPricingBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
