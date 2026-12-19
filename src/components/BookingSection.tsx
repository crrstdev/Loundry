import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import {
  MALANG_KOTA_DISTRICTS,
  OUTSIDE_AREA_OPTION,
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from '../utils/areaValidation';
import {
  BookingFormInput,
  BookingValidationErrors,
  buildBookingSummary,
  formatServicePrice,
  validateBookingForm,
} from '../utils/whatsappBooking';

interface BookingSectionProps {
  initialServiceId?: string;
  initialWeight?: string;
  standalone?: boolean;
}

export function BookingSection({
  initialServiceId,
  initialWeight,
  standalone = false,
}: BookingSectionProps) {
  const { language, t, formatText } = useTranslation();
  const todayIso = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState<BookingFormInput>({
    fullName: '',
    whatsapp: '',
    selectedDistrict: '',
    pickupAddress: '',
    addressLandmark: '',
    sameDeliveryAddress: true,
    deliveryAddress: '',
    pickupDate: todayIso,
    pickupTime: siteConfig.operatingHours.pickupSlotIds[0],
    serviceId: initialServiceId || siteConfig.services[0].id,
    estimatedWeight:
      initialWeight || `${siteConfig.services[0].defaultUnits} ${siteConfig.services[0].unitLabel}`,
    notes: '',
  });

  const [hasSubmittedInvalid, setHasSubmittedInvalid] = useState(false);
  const [hasSubmittedValid, setHasSubmittedValid] = useState(false);
  const summaryRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialServiceId && siteConfig.services.some((s) => s.id === initialServiceId)) {
      setForm((prev) => ({
        ...prev,
        serviceId: initialServiceId,
        estimatedWeight: initialWeight || prev.estimatedWeight,
      }));
      setHasSubmittedValid(false);
    } else if (initialWeight) {
      setForm((prev) => ({ ...prev, estimatedWeight: initialWeight }));
      setHasSubmittedValid(false);
    }
  }, [initialServiceId, initialWeight]);

  const effectiveDeliveryAddress = form.sameDeliveryAddress
    ? form.pickupAddress
    : form.deliveryAddress;

  const liveAreaCheck =
    form.selectedDistrict || form.pickupAddress || form.deliveryAddress
      ? validateMalangKotaArea({
          selectedDistrict: form.selectedDistrict,
          pickupAddress: form.pickupAddress,
          deliveryAddress: effectiveDeliveryAddress,
        })
      : { valid: true, message: '' };

  const isOutsideAreaBlocked =
    !liveAreaCheck.valid && liveAreaCheck.code === 'OUTSIDE_AREA';

  // Recompute localized validation errors reactively so language switching never mixes languages
  const errors: BookingValidationErrors = useMemo(() => {
    if (!hasSubmittedInvalid) return {};
    return validateBookingForm(form, siteConfig.services, language).errors;
  }, [form, hasSubmittedInvalid, language]);

  // Recompute localized WhatsApp booking summary reactively so language switching updates the message cleanly
  const summary = useMemo(() => {
    if (!hasSubmittedValid) return null;
    return buildBookingSummary(form, siteConfig, language);
  }, [form, hasSubmittedValid, language]);

  const updateField = <K extends keyof BookingFormInput>(key: K, value: BookingFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setHasSubmittedValid(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(form, siteConfig.services, language);

    if (!validation.valid) {
      setHasSubmittedInvalid(true);
      setHasSubmittedValid(false);
      return;
    }

    setHasSubmittedInvalid(false);
    setHasSubmittedValid(true);

    requestAnimationFrame(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <section
      id="booking-form"
      className={`${
        standalone
          ? 'py-12 lg:py-20 bg-[#EFE8FC]/60 min-h-[calc(100vh-74px)]'
          : 'py-20 lg:py-24 bg-white'
      } scroll-mt-20`}
    >
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#5C3D68]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.booking.eyebrow}</span>
          </p>
          {standalone ? (
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
              {t.booking.titleStandalone}
            </h1>
          ) : (
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
              {t.booking.titleHome}
            </h2>
          )}
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-[#5C3D68]">
            {t.booking.subtitle}
          </p>
        </div>

        <div className="mt-10 rounded-[32px] bg-[#F7F6F8] p-6 sm:p-10 shadow-[0_18px_48px_rgba(50,20,63,0.06)]">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {(isOutsideAreaBlocked || errors.area) && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-900"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    {isOutsideAreaBlocked ? t.booking.outsideAreaTitle : errors.area}
                  </p>
                  <p className="mt-1 text-xs text-red-800">{t.booking.outsideAreaDetail}</p>
                </div>
              </div>
            )}

            {/* 1. Full Name & 2. WhatsApp Number */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-name" className="block text-xs font-bold text-[#32143F]">
                  1. {t.booking.name} <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <input
                  id="bk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder={t.booking.namePlaceholder}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="bk-whatsapp" className="block text-xs font-bold text-[#32143F]">
                  2. {t.booking.whatsapp}{' '}
                  <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <input
                  id="bk-whatsapp"
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                  placeholder={t.booking.whatsappPlaceholder}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.whatsapp && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.whatsapp}
                  </p>
                )}
              </div>
            </div>

            {/* District Selector */}
            <div>
              <label htmlFor="bk-district" className="block text-xs font-bold text-[#32143F]">
                {t.booking.district} <span className="text-red-600">{t.common.requiredMark}</span>
              </label>
              <select
                id="bk-district"
                value={form.selectedDistrict}
                onChange={(e) =>
                  updateField('selectedDistrict', e.target.value as SelectedServiceDistrict)
                }
                className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
              >
                <option value="">{t.booking.districtPlaceholder}</option>
                {MALANG_KOTA_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {formatText(t.booking.districtItem, { district })}
                  </option>
                ))}
                <option value={OUTSIDE_AREA_OPTION}>{t.booking.districtOutside}</option>
              </select>
            </div>

            {/* 3. Pickup Address & 4. Landmark */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-pickup" className="block text-xs font-bold text-[#32143F]">
                  3. {t.booking.pickup} <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <textarea
                  id="bk-pickup"
                  rows={2}
                  value={form.pickupAddress}
                  onChange={(e) => updateField('pickupAddress', e.target.value)}
                  placeholder={t.booking.pickupPlaceholder}
                  className="mt-1.5 w-full rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.pickupAddress && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.pickupAddress}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="bk-landmark" className="block text-xs font-bold text-[#32143F]">
                  4. {t.booking.landmark}{' '}
                  <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <textarea
                  id="bk-landmark"
                  rows={2}
                  value={form.addressLandmark}
                  onChange={(e) => updateField('addressLandmark', e.target.value)}
                  placeholder={t.booking.landmarkPlaceholder}
                  className="mt-1.5 w-full rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.addressLandmark && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.addressLandmark}
                  </p>
                )}
              </div>
            </div>

            {/* 5. Delivery Address */}
            <div className="rounded-2xl bg-white p-4 border border-[#32143F]/10">
              <label className="flex cursor-pointer items-center gap-3 text-xs sm:text-sm font-semibold text-[#32143F]">
                <input
                  type="checkbox"
                  checked={form.sameDeliveryAddress}
                  onChange={(e) => updateField('sameDeliveryAddress', e.target.checked)}
                  className="h-4 w-4 accent-[#32143F] rounded"
                />
                <span>5. {t.booking.sameDelivery}</span>
              </label>

              {!form.sameDeliveryAddress && (
                <div className="mt-3">
                  <label htmlFor="bk-delivery" className="block text-xs font-bold text-[#32143F]">
                    {t.booking.delivery}{' '}
                    <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <textarea
                    id="bk-delivery"
                    rows={2}
                    value={form.deliveryAddress}
                    onChange={(e) => updateField('deliveryAddress', e.target.value)}
                    placeholder={t.booking.deliveryPlaceholder}
                    className="mt-1.5 w-full rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                  {errors.deliveryAddress && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.deliveryAddress}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 6. Pickup Date & 7. Pickup Time */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-date" className="block text-xs font-bold text-[#32143F]">
                  6. {t.booking.date} <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <input
                  id="bk-date"
                  type="date"
                  min={todayIso}
                  value={form.pickupDate}
                  onChange={(e) => updateField('pickupDate', e.target.value)}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.pickupDate && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.pickupDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="bk-time" className="block text-xs font-bold text-[#32143F]">
                  7. {t.booking.time} <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <select
                  id="bk-time"
                  value={form.pickupTime}
                  onChange={(e) => updateField('pickupTime', e.target.value)}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                >
                  {siteConfig.operatingHours.pickupSlotIds.map((slotId) => (
                    <option key={slotId} value={slotId}>
                      {t.pickupSlots[slotId]}
                    </option>
                  ))}
                </select>
                {errors.pickupTime && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.pickupTime}
                  </p>
                )}
              </div>
            </div>

            {/* 8. Service Type & 9. Laundry Weight */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="bk-service" className="block text-xs font-bold text-[#32143F]">
                  8. {t.booking.service}{' '}
                  <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <select
                  id="bk-service"
                  value={form.serviceId}
                  onChange={(e) => updateField('serviceId', e.target.value)}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                >
                  {siteConfig.services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {t.services[service.id].name} ({formatServicePrice(service)})
                    </option>
                  ))}
                </select>
                {errors.serviceId && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.serviceId}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="bk-weight" className="block text-xs font-bold text-[#32143F]">
                  9. {t.booking.weight}{' '}
                  <span className="text-red-600">{t.common.requiredMark}</span>
                </label>
                <input
                  id="bk-weight"
                  type="text"
                  value={form.estimatedWeight}
                  onChange={(e) => updateField('estimatedWeight', e.target.value)}
                  placeholder={t.booking.weightPlaceholder}
                  className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                />
                {errors.estimatedWeight && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {errors.estimatedWeight}
                  </p>
                )}
              </div>
            </div>

            {/* 10. Additional Notes */}
            <div>
              <label htmlFor="bk-notes" className="block text-xs font-bold text-[#32143F]">
                10. {t.booking.notes} ({t.common.optional})
              </label>
              <textarea
                id="bk-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder={t.booking.notesPlaceholder}
                className="mt-1.5 w-full rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
              />
            </div>

            <button
              type="submit"
              disabled={isOutsideAreaBlocked}
              className={`inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 ${
                isOutsideAreaBlocked
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#32143F] text-white shadow-sm hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0'
              }`}
            >
              <span>{t.booking.submit}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Auto-formatted WhatsApp Summary Confirmation */}
          {summary && (
            <section
              ref={summaryRef}
              aria-label={t.booking.summary.ariaLabel}
              className="mt-8 rounded-3xl bg-[#DCCCF5] p-6 sm:p-8 text-[#32143F] animate-fade-up"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-[#32143F]" aria-hidden="true" />
                <h3 className="font-display text-xl font-extrabold">{t.booking.summary.title}</h3>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.nameWhatsapp}
                  </dt>
                  <dd className="font-bold">
                    {summary.fullName} · {summary.whatsapp}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.serviceEstimate}
                  </dt>
                  <dd className="font-bold">
                    {summary.serviceName} ({summary.estimatedWeight})
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.districtSchedule}
                  </dt>
                  <dd className="font-semibold">
                    {summary.district} · {summary.pickupSchedule}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.estimatedCost}
                  </dt>
                  <dd className="font-bold tabular-nums">{summary.estimatedCostText}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.pickupAddress}
                  </dt>
                  <dd className="font-medium">
                    {summary.pickupAddress} ({summary.addressLandmark})
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.deliveryAddress}
                  </dt>
                  <dd className="font-medium">{summary.deliveryAddress}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-bold text-[#32143F]/70">
                    {t.booking.summary.notes}
                  </dt>
                  <dd className="font-medium">{summary.notes}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#32143F]/15 pt-5">
                <p className="text-xs text-[#32143F]/80">{t.booking.summary.helperText}</p>
                <a
                  href={summary.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#FFC3A5]" aria-hidden="true" />
                  <span>{t.booking.summary.openWhatsApp}</span>
                </a>
              </div>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
