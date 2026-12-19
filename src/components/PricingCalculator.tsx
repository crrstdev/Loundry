import { useState } from 'react';
import { ArrowUpRight, Minus, Plus, Truck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { calculateLaundryEstimate, formatIdr } from '../utils/pricingCalculator';
import { RevealOnScroll } from './RevealOnScroll';

export interface CalculatorSelection {
  serviceId: string;
  estimatedWeight: string;
}

interface PricingCalculatorProps {
  onBookEstimate: (selection: CalculatorSelection) => void;
}

export function PricingCalculator({ onBookEstimate }: PricingCalculatorProps) {
  const { t, formatText } = useTranslation();
  const [selectedServiceId, setSelectedServiceId] = useState<string>(siteConfig.services[0].id);
  const [units, setUnits] = useState<number>(6);
  const [includePickupDelivery, setIncludePickupDelivery] = useState<boolean>(true);

  const service =
    siteConfig.services.find((item) => item.id === selectedServiceId) ?? siteConfig.services[0];
  const localizedService = t.services[service.id];
  const unitText = service.unitLabel === 'kg' ? t.common.perKg : t.common.perItem;

  const handleSelectService = (nextId: string) => {
    setSelectedServiceId(nextId);
    const nextService = siteConfig.services.find((item) => item.id === nextId);
    if (nextService) {
      setUnits((prev) =>
        Math.max(nextService.minUnits, Math.min(nextService.maxUnits, prev || nextService.defaultUnits))
      );
    }
  };

  const estimate = calculateLaundryEstimate({
    service,
    units,
    includePickupDelivery,
  });

  const sliderProgress =
    ((estimate.units - service.minUnits) / Math.max(1, service.maxUnits - service.minUnits)) * 100;

  return (
    <section id="pricing" className="bg-white py-20 lg:py-28 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Heading + Rate Summary */}
          <RevealOnScroll className="lg:col-span-6">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              {t.pricing.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.04] tracking-tight text-[#32143F]">
              {t.pricing.titleLine1}
              <br />
              {t.pricing.titleLine2}
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#5C3D68]">
              {t.pricing.subtitle}
            </p>

            {/* Quick Configurable Price Table */}
            <div className="mt-8 max-w-md divide-y divide-[#32143F]/10 border-t border-b border-[#32143F]/10">
              {siteConfig.services.map((item) => {
                const isSelected = item.id === selectedServiceId;
                const itemUnit = item.unitLabel === 'kg' ? t.common.perKg : t.common.perItem;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectService(item.id)}
                    className={`flex w-full items-center justify-between py-3 text-left transition-colors ${
                      isSelected ? 'text-[#32143F] font-bold' : 'text-[#5C3D68] hover:text-[#32143F]'
                    }`}
                  >
                    <span className="text-sm">{t.services[item.id].name}</span>
                    <span className="text-sm tabular-nums font-bold">
                      {formatIdr(item.pricePerUnit)} / {itemUnit}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#5C3D68]">
              {t.pricing.disclaimer}{' '}
              {formatText(t.pricing.freePickupNote, {
                threshold: siteConfig.pricing.freePickupThresholdKg,
              })}
            </p>
          </RevealOnScroll>

          {/* Right Rounded Lavender Calculator Card */}
          <RevealOnScroll className="lg:col-span-6" delayMs={120}>
            <div className="rounded-[32px] bg-[#DCCCF5] p-6 sm:p-9 text-[#32143F] shadow-[0_24px_60px_rgba(50,20,63,0.10)]">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                  {t.pricing.cardTitle}
                </h3>
                <span className="text-xs font-bold text-[#32143F] bg-white px-3.5 py-1.5 rounded-full whitespace-nowrap">
                  {t.pricing.cardBadge}
                </span>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="calc-service-select"
                  className="block text-xs font-bold text-[#32143F]/80 mb-2"
                >
                  {t.pricing.serviceLabel}
                </label>
                <select
                  id="calc-service-select"
                  value={selectedServiceId}
                  onChange={(e) => handleSelectService(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-[#32143F] border border-transparent focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#32143F]/20"
                >
                  {siteConfig.services.map((item) => {
                    const itemUnit = item.unitLabel === 'kg' ? t.common.perKg : t.common.perItem;
                    return (
                      <option key={item.id} value={item.id}>
                        {t.services[item.id].name} — {formatIdr(item.pricePerUnit)} / {itemUnit}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
                  <label htmlFor="calc-weight-slider" className="text-xs font-bold text-[#32143F]/80">
                    {service.unitLabel === 'kg' ? t.pricing.weightLabelKg : t.pricing.weightLabelItem}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUnits((prev) => Math.max(service.minUnits, prev - 1))}
                      aria-label={formatText(t.pricing.decreaseAria, { unit: unitText })}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#32143F] hover:bg-white transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <output
                      key={`${service.id}-${estimate.units}`}
                      htmlFor="calc-weight-slider"
                      className="min-w-[68px] text-right font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums animate-pop-value"
                    >
                      {estimate.units}
                      <span className="ml-0.5 text-base font-bold text-[#32143F]/75">
                        {unitText}
                      </span>
                    </output>
                    <button
                      type="button"
                      onClick={() => setUnits((prev) => Math.min(service.maxUnits, prev + 1))}
                      aria-label={formatText(t.pricing.increaseAria, { unit: unitText })}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#32143F] hover:bg-white transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  id="calc-weight-slider"
                  type="range"
                  min={service.minUnits}
                  max={service.maxUnits}
                  step={1}
                  value={estimate.units}
                  onChange={(e) => setUnits(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #32143F 0%, #32143F ${sliderProgress}%, rgba(255,255,255,0.75) ${sliderProgress}%, rgba(255,255,255,0.75) 100%)`,
                  }}
                  className="pickup-slider mt-4 w-full"
                />

                <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-[#32143F]/70 tabular-nums">
                  <span>
                    {formatText(t.pricing.minLabel, { min: service.minUnits, unit: unitText })}
                  </span>
                  <span>
                    {formatText(t.pricing.maxLabel, { max: service.maxUnits, unit: unitText })}
                  </span>
                </div>
              </div>

              <label className="mt-6 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white/65 px-4 py-3.5 text-sm font-semibold text-[#32143F] hover:bg-white/85 transition-colors">
                <span className="inline-flex items-center gap-2.5">
                  <Truck className="h-4 w-4 text-[#32143F]" aria-hidden="true" />
                  <span>{t.pricing.pickupToggle}</span>
                </span>
                <input
                  type="checkbox"
                  checked={includePickupDelivery}
                  onChange={(e) => setIncludePickupDelivery(e.target.checked)}
                  className="h-4 w-4 accent-[#32143F] rounded"
                />
              </label>

              <div className="mt-6 space-y-2.5 border-t border-[#32143F]/15 pt-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#32143F]/80">
                    {localizedService.name} ({estimate.units} {unitText} ×{' '}
                    {formatIdr(estimate.pricePerUnit)})
                  </span>
                  <span className="font-bold tabular-nums">{formatIdr(estimate.baseSubtotal)}</span>
                </div>

                {estimate.additionalFee > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#32143F]/80">{t.pricing.additionalFeeLabel}</span>
                    <span className="font-bold tabular-nums">
                      {formatIdr(estimate.additionalFee)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[#32143F]/80">{t.pricing.pickupFeeLabel}</span>
                  <span className="font-bold tabular-nums">
                    {!includePickupDelivery
                      ? t.pricing.selfDropLabel
                      : estimate.isFreePickupQualified
                      ? t.pricing.freeLabel
                      : formatIdr(estimate.pickupFeeApplied)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between border-t border-[#32143F]/20 pt-5">
                <div>
                  <p className="text-xs font-bold text-[#32143F]/75">{t.pricing.totalLabel}</p>
                  <p className="mt-0.5 text-[11px] text-[#32143F]/70">{t.pricing.disclaimer}</p>
                </div>
                <p
                  key={`${estimate.estimatedTotal}`}
                  data-testid="calculator-total"
                  className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums animate-pop-value whitespace-nowrap"
                >
                  {formatIdr(estimate.estimatedTotal)}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onBookEstimate({
                    serviceId: service.id,
                    estimatedWeight: `${estimate.units} ${unitText}`,
                  })
                }
                className="mt-7 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCCCF5]"
              >
                <span>{t.pricing.cta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
