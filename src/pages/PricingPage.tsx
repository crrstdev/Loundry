import { useEffect } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Info, Truck } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { RevealOnScroll } from '../components/RevealOnScroll';
import {
  additionalFees,
  orderedLaundryServices,
  totalAdditionalFees,
} from '../config/pricingConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { trackSafeEvent } from '../utils/analytics';
import { formatIdr } from '../utils/pricingCalculator';

interface PricingPageProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

export function PricingPage({ onNavigate }: PricingPageProps) {
  const { language, t } = useTranslation();

  useEffect(() => {
    trackSafeEvent('pricing_view', { location: 'pricing_page' });
  }, []);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white">
      {/* Lavender Header */}
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: language === 'en' ? 'Pricing' : 'Harga' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />
          <div className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">{t.pricing.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'Transparent Laundry Pricing in Malang City'
                : 'Daftar Harga Laundry Malang Kota'}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
              {t.pricing.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Pricing Table + Additional Fee Card */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Official Rate Table */}
            <RevealOnScroll className="lg:col-span-7">
              <div className="overflow-hidden rounded-[32px] bg-[#F7F6F8] border border-[#32143F]/8 shadow-[0_18px_48px_rgba(50,20,63,0.05)]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#32143F] text-white text-xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-5 sm:px-6">{t.pricing.tableColService}</th>
                        <th className="py-4 px-4 text-right">{t.pricing.tableColPrice}</th>
                        <th className="py-4 px-4 text-center">{t.pricing.tableColUnit}</th>
                        <th className="py-4 px-5 sm:px-6 text-right">{t.pricing.tableColStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#32143F]/10 bg-white text-sm">
                      {orderedLaundryServices.map((service) => {
                        const localized = t.services[service.id];
                        const unitDisplay =
                          service.available && service.unit
                            ? `/${service.unit === 'kg' ? t.common.perKg : t.common.perItem}`
                            : '-';
                        return (
                          <tr
                            key={service.id}
                            className={
                              service.available
                                ? 'hover:bg-[#F7F6F8]/70 transition-colors'
                                : 'bg-amber-50/40'
                            }
                          >
                            <td className="py-4 px-5 sm:px-6 font-bold text-[#32143F]">
                              {localized.name}
                            </td>
                            <td className="py-4 px-4 text-right font-extrabold tabular-nums text-[#32143F]">
                              {service.available && service.price !== null
                                ? formatIdr(service.price)
                                : '-'}
                            </td>
                            <td className="py-4 px-4 text-center text-[#5C3D68] font-medium">
                              {unitDisplay}
                            </td>
                            <td className="py-4 px-5 sm:px-6 text-right">
                              {service.available ? (
                                <span className="inline-flex rounded-full bg-[#E8F8EE] px-3 py-1 text-[11px] font-bold text-[#14653A] whitespace-nowrap">
                                  {t.common.available}
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 border border-amber-300/70 whitespace-nowrap">
                                  {t.common.comingSoon}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </RevealOnScroll>

            {/* Right Flat Additional Fees Card */}
            <RevealOnScroll className="lg:col-span-5" delayMs={100}>
              <div className="rounded-[32px] bg-[#DCCCF5] p-6 sm:p-8 text-[#32143F] shadow-[0_24px_60px_rgba(50,20,63,0.09)]">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#32143F]">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight">
                  {t.pricing.feesCardTitle}
                </h2>
                <p className="mt-2 text-sm text-[#32143F]/80">{t.pricing.feesCardSubtitle}</p>

                <div className="mt-6 rounded-2xl bg-white/85 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C3D68] border-b border-[#32143F]/10">
                    <span>{t.pricing.feeColComponent}</span>
                    <span>{t.pricing.feeColCost}</span>
                  </div>
                  <div className="divide-y divide-[#32143F]/10 text-sm">
                    <div className="flex items-center justify-between px-4 py-3.5">
                      <span className="font-semibold text-[#32143F]">
                        {t.pricing.pickupDeliveryLabel}
                      </span>
                      <span className="font-extrabold tabular-nums">
                        {formatIdr(additionalFees.pickupDelivery)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3.5">
                      <span className="font-semibold text-[#32143F]">
                        {t.pricing.serviceFeeLabel}
                      </span>
                      <span className="font-extrabold tabular-nums">
                        {formatIdr(additionalFees.serviceFee)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-4 bg-[#32143F] text-white">
                      <span className="font-bold">{t.pricing.totalAdditionalLabel}</span>
                      <span className="font-display text-lg font-extrabold tabular-nums">
                        {formatIdr(totalAdditionalFees)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <a
                    href="/booking"
                    onClick={(e) => {
                      trackSafeEvent('booking_click', { location: 'pricing_card' });
                      handleLink(e, '/booking');
                    }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
                  >
                    <span>{t.pricing.ctaBook}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="/services"
                    onClick={(e) => handleLink(e, '/services')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-white/80 px-6 py-2.5 text-xs font-bold text-[#32143F] hover:bg-white transition-colors"
                  >
                    <span>{t.pricing.ctaServices}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Important Notes */}
          <RevealOnScroll className="mt-10" delayMs={120}>
            <div className="rounded-[28px] bg-[#FFC3A5]/35 border border-[#FFC3A5] p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-[#32143F]">
                <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-lg font-extrabold">{t.pricing.notesTitle}</h2>
              </div>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-[#32143F]/90">
                {t.pricing.notes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#32143F]" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
