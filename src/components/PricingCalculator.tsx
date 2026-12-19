import { useState } from 'react';
import { ArrowUpRight, Minus, Plus, Truck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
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
  const [selectedServiceId, setSelectedServiceId] = useState<string>(siteConfig.services[0].id);
  const [units, setUnits] = useState<number>(6);
  const [includePickupDelivery, setIncludePickupDelivery] = useState<boolean>(true);

  const service =
    siteConfig.services.find((item) => item.id === selectedServiceId) ?? siteConfig.services[0];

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
              Less mystery. More clean laundry.
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.04] tracking-tight text-[#32143F]">
              A lighter load.
              <br />
              A clear price.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#5C3D68]">
              No complicated subscriptions. Just simple laundry pricing. Estimasi biaya transparan
              sebelum kurir menjemput di wilayah Malang Kota.
            </p>

            {/* Quick Configurable Price Table */}
            <div className="mt-8 max-w-md divide-y divide-[#32143F]/10 border-t border-b border-[#32143F]/10">
              {siteConfig.services.map((item) => {
                const isSelected = item.id === selectedServiceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectService(item.id)}
                    className={`flex w-full items-center justify-between py-3.5 text-left transition-colors ${
                      isSelected ? 'text-[#32143F] font-bold' : 'text-[#5C3D68] hover:text-[#32143F]'
                    }`}
                  >
                    <span className="text-sm">{item.name}</span>
                    <span className="text-sm tabular-nums font-bold">
                      {formatIdr(item.pricePerUnit)} / {item.unitLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#5C3D68]">
              {siteConfig.pricing.disclaimer} Gratis ongkir pickup &amp; delivery untuk pesanan
              kiloan minimal {siteConfig.pricing.freePickupThresholdKg} kg di Malang Kota.
            </p>
          </RevealOnScroll>

          {/* Right Rounded Lavender Calculator Card (Spin Club inspired) */}
          <RevealOnScroll className="lg:col-span-6" delayMs={120}>
            <div className="rounded-[32px] bg-[#DCCCF5] p-6 sm:p-9 text-[#32143F] shadow-[0_24px_60px_rgba(50,20,63,0.10)]">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                  Your weekly reset
                </h3>
                <span className="text-xs font-bold text-[#32143F] bg-white px-3.5 py-1.5 rounded-full whitespace-nowrap">
                  Pay as you go
                </span>
              </div>

              {/* Service Selector */}
              <div className="mt-6">
                <label
                  htmlFor="calc-service-select"
                  className="block text-xs font-bold text-[#32143F]/80 mb-2"
                >
                  Pilih jenis layanan
                </label>
                <select
                  id="calc-service-select"
                  value={selectedServiceId}
                  onChange={(e) => handleSelectService(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-[#32143F] border border-transparent focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#32143F]/20"
                >
                  {siteConfig.services.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {formatIdr(item.pricePerUnit)} / {item.unitLabel}
                    </option>
                  ))}
                </select>
              </div>

              {/* Weight / Quantity Slider */}
              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
                  <label htmlFor="calc-weight-slider" className="text-xs font-bold text-[#32143F]/80">
                    {service.unitLabel === 'kg'
                      ? 'Seberapa besar cucianmu?'
                      : 'Berapa banyak item?'}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUnits((prev) => Math.max(service.minUnits, prev - 1))}
                      aria-label={`Kurangi jumlah ${service.unitLabel}`}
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
                        {estimate.unitLabel}
                      </span>
                    </output>
                    <button
                      type="button"
                      onClick={() => setUnits((prev) => Math.min(service.maxUnits, prev + 1))}
                      aria-label={`Tambah jumlah ${service.unitLabel}`}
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
                    Ringan / {service.minUnits} {service.unitLabel}
                  </span>
                  <span>
                    Penuh / {service.maxUnits} {service.unitLabel}
                  </span>
                </div>
              </div>

              {/* Pickup & Delivery Toggle */}
              <label className="mt-6 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white/65 px-4 py-3.5 text-sm font-semibold text-[#32143F] hover:bg-white/85 transition-colors">
                <span className="inline-flex items-center gap-2.5">
                  <Truck className="h-4 w-4 text-[#32143F]" aria-hidden="true" />
                  <span>Pickup &amp; Delivery (Malang Kota)</span>
                </span>
                <input
                  type="checkbox"
                  checked={includePickupDelivery}
                  onChange={(e) => setIncludePickupDelivery(e.target.checked)}
                  className="h-4 w-4 accent-[#32143F] rounded"
                />
              </label>

              {/* Breakdown Rows */}
              <div className="mt-6 space-y-2.5 border-t border-[#32143F]/15 pt-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#32143F]/80">
                    {estimate.serviceName} ({estimate.units} {estimate.unitLabel} ×{' '}
                    {formatIdr(estimate.pricePerUnit)})
                  </span>
                  <span className="font-bold tabular-nums">{formatIdr(estimate.baseSubtotal)}</span>
                </div>

                {estimate.additionalFee > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#32143F]/80">Biaya tambahan layanan</span>
                    <span className="font-bold tabular-nums">
                      {formatIdr(estimate.additionalFee)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[#32143F]/80">Pickup &amp; delivery</span>
                  <span className="font-bold tabular-nums">
                    {!includePickupDelivery
                      ? 'Antar sendiri'
                      : estimate.isFreePickupQualified
                      ? 'Gratis'
                      : formatIdr(estimate.pickupFeeApplied)}
                  </span>
                </div>
              </div>

              {/* Estimated Total */}
              <div className="mt-5 flex items-end justify-between border-t border-[#32143F]/20 pt-5">
                <div>
                  <p className="text-xs font-bold text-[#32143F]/75">Total estimasi pembayaran</p>
                  <p className="mt-0.5 text-[11px] text-[#32143F]/70">
                    {siteConfig.pricing.disclaimer}
                  </p>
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
                    estimatedWeight: `${estimate.units} ${estimate.unitLabel}`,
                  })
                }
                className="mt-7 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#DCCCF5]"
              >
                <span>BOOK YOUR LAUNDRY</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
