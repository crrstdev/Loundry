import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  additionalFees,
  availableLaundryServices,
  orderedLaundryServices,
} from '../config/pricingConfig';
import { siteConfig, TERMS_VERSION } from '../config/siteConfig';
import { CourierChecklistCard } from './CourierChecklistCard';
import type { AppRoute } from './Header';
import { useTranslation } from '../contexts/LanguageContext';
import {
  MALANG_KOTA_DISTRICTS,
  OUTSIDE_AREA_OPTION,
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from '../utils/areaValidation';
import {
  calculateLaundryEstimate,
  formatIdr,
  getServiceById,
} from '../utils/pricingCalculator';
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
  onNavigate?: (path: AppRoute) => void;
}

const BOOKING_DRAFT_KEY = 'pickupme_booking_draft';
const CONSENT_RECORD_KEY = 'pickupme_last_consent';

function parseInitialQuantity(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const match = raw.replace(',', '.').match(/\d+(\.\d+)?/);
  if (!match) return fallback;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function BookingSection({
  initialServiceId,
  initialWeight,
  standalone = true,
  onNavigate,
}: BookingSectionProps) {
  const { language, t, formatText } = useTranslation();
  const todayIso = new Date().toISOString().split('T')[0];

  const defaultService = useMemo(() => {
    if (initialServiceId) {
      const candidate = getServiceById(initialServiceId);
      if (candidate.available) return candidate;
    }
    return availableLaundryServices[0];
  }, [initialServiceId]);

  const [form, setForm] = useState<BookingFormInput>(() => {
    const base: BookingFormInput = {
      fullName: '',
      whatsapp: '',
      selectedDistrict: '',
      subDistrict: '',
      pickupAddress: '',
      addressLandmark: '',
      googleMapsLink: '',
      sameDeliveryAddress: true,
      deliveryAddress: '',
      pickupDate: todayIso,
      pickupTime: siteConfig.operatingHours.pickupSlotIds[0],
      serviceId: defaultService.id,
      quantity: parseInitialQuantity(initialWeight, defaultService.defaultUnits),
      includePickupDelivery: true,
      notes: '',
      acceptedTerms: false,
      confirmedItemDetails: false,
    };
    if (typeof window === 'undefined' || initialServiceId) return base;
    try {
      const saved = window.sessionStorage.getItem(BOOKING_DRAFT_KEY);
      if (!saved) return base;
      const parsed = JSON.parse(saved) as Partial<BookingFormInput>;
      return {
        ...base,
        ...parsed,
        acceptedTerms: Boolean(parsed.acceptedTerms),
        confirmedItemDetails: Boolean(parsed.confirmedItemDetails),
      };
    } catch {
      return base;
    }
  });

  const [hasSubmittedInvalid, setHasSubmittedInvalid] = useState(false);
  const [hasSubmittedValid, setHasSubmittedValid] = useState(false);
  const [consentTimestamp, setConsentTimestamp] = useState<string>('');
  const [showChecklist, setShowChecklist] = useState(false);
  const summaryRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [form]);

  useEffect(() => {
    if (!initialServiceId) return;
    const candidate = getServiceById(initialServiceId);
    if (candidate.available) {
      setForm((prev) => ({
        ...prev,
        serviceId: candidate.id,
        quantity: parseInitialQuantity(initialWeight, candidate.defaultUnits),
      }));
      setHasSubmittedValid(false);
    }
  }, [initialServiceId, initialWeight]);

  const activeService = useMemo(() => getServiceById(form.serviceId), [form.serviceId]);
  const localizedService = t.services[activeService.id];
  const unitText = activeService.unit === 'item' ? t.common.perItem : t.common.perKg;

  const estimate = useMemo(
    () =>
      calculateLaundryEstimate({
        service: activeService,
        quantity: form.quantity,
        includePickupDelivery: form.includePickupDelivery,
        pickupDeliveryFee: additionalFees.pickupDelivery,
        serviceFee: additionalFees.serviceFee,
      }),
    [activeService, form.quantity, form.includePickupDelivery]
  );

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

  const errors: BookingValidationErrors = useMemo(() => {
    if (!hasSubmittedInvalid) return {};
    return validateBookingForm(form, orderedLaundryServices, language).errors;
  }, [form, hasSubmittedInvalid, language]);

  const hasAcceptedAllTerms = form.acceptedTerms && form.confirmedItemDetails;

  const summary = useMemo(() => {
    if (!hasSubmittedValid || !hasAcceptedAllTerms) return null;
    return buildBookingSummary(
      {
        ...form,
        termsVersion: TERMS_VERSION,
        consentTimestamp: consentTimestamp || new Date().toISOString(),
      },
      siteConfig,
      language
    );
  }, [form, hasSubmittedValid, hasAcceptedAllTerms, consentTimestamp, language]);

  const updateField = <K extends keyof BookingFormInput>(key: K, value: BookingFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setHasSubmittedValid(false);
  };

  const handleSelectService = (nextId: string) => {
    const nextService = getServiceById(nextId);
    if (!nextService.available) return;
    setForm((prev) => ({
      ...prev,
      serviceId: nextService.id,
      quantity: Math.max(nextService.minUnits, Math.min(nextService.maxUnits, nextService.defaultUnits)),
    }));
    setHasSubmittedValid(false);
  };

  const handleTermsLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate('/terms-and-conditions');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(form, orderedLaundryServices, language);

    if (!validation.valid) {
      setHasSubmittedInvalid(true);
      setHasSubmittedValid(false);
      return;
    }

    const nowIso = new Date().toISOString();
    setConsentTimestamp(nowIso);
    try {
      window.localStorage.setItem(
        CONSENT_RECORD_KEY,
        JSON.stringify({
          acceptedTerms: true,
          confirmedItemDetails: true,
          termsVersion: TERMS_VERSION,
          consentTimestamp: nowIso,
          customerName: form.fullName.trim(),
          serviceId: form.serviceId,
        })
      );
    } catch {
      // Ignore storage errors gracefully
    }

    setHasSubmittedInvalid(false);
    setHasSubmittedValid(true);

    // Sync real booking into Courier Portal order queue (non-blocking)
    void fetch('/api/orders/from-booking', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'PickupMe',
      },
      body: JSON.stringify({
        customerName: form.fullName.trim(),
        customerWhatsapp: form.whatsapp.trim(),
        customerAddress: form.pickupAddress.trim(),
        district: form.selectedDistrict,
        subdistrict: form.subDistrict || '',
        serviceName: localizedService.name,
        pickupDate: form.pickupDate,
        pickupSlot: form.pickupTime,
        estimatedTotal: estimate.estimatedTotal ?? 0,
        notes: form.notes || '',
      }),
    }).catch(() => {
      // Keep customer WhatsApp booking summary functional even if API is unreachable
    });

    requestAnimationFrame(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <section
      id="booking-form"
      className={`${
        standalone
          ? 'py-12 lg:py-20 bg-[#F7F6F8] min-h-[calc(100vh-74px)]'
          : 'py-20 lg:py-24 bg-white'
      } scroll-mt-20`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#5C3D68]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.booking.eyebrow}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
            {t.booking.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#5C3D68]">{t.booking.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 rounded-[32px] bg-white p-6 sm:p-9 shadow-[0_18px_48px_rgba(50,20,63,0.06)] border border-[#32143F]/6">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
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

              {/* 1. Service & Quantity */}
              <div className="space-y-4">
                <h2 className="font-display text-base font-extrabold text-[#32143F] border-b border-[#32143F]/10 pb-2">
                  {t.booking.sectionService}
                </h2>

                <div>
                  <label htmlFor="bk-service" className="block text-xs font-bold text-[#32143F]">
                    {t.booking.service} <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <select
                    id="bk-service"
                    value={form.serviceId}
                    onChange={(e) => handleSelectService(e.target.value)}
                    className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm font-semibold text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  >
                    {orderedLaundryServices.map((service) => (
                      <option
                        key={service.id}
                        value={service.id}
                        disabled={!service.available}
                      >
                        {t.services[service.id].name}{' '}
                        {service.available
                          ? `(${formatServicePrice(service)})`
                          : `— ${t.common.comingSoon}`}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-[11px] text-[#5C3D68]">{t.booking.comingSoonNote}</p>
                  {errors.serviceId && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.serviceId}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-quantity" className="block text-xs font-bold text-[#32143F]">
                    {activeService.unit === 'item'
                      ? t.booking.weightLabelItem
                      : t.booking.weightLabelKg}{' '}
                    <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <div className="mt-1.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'quantity',
                          Math.max(activeService.minUnits, Math.round((form.quantity - 1) * 10) / 10)
                        )
                      }
                      aria-label={formatText(t.booking.decreaseAria, { unit: unitText })}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EFE8FC] text-[#32143F] hover:bg-[#DCCCF5] transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      id="bk-quantity"
                      type="number"
                      min={activeService.minUnits}
                      max={activeService.maxUnits}
                      step={activeService.unit === 'item' ? 1 : 0.5}
                      value={form.quantity}
                      onChange={(e) => updateField('quantity', Number(e.target.value))}
                      className="min-h-[46px] flex-1 rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-center text-base font-extrabold tabular-nums text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    <span className="text-sm font-bold text-[#5C3D68] w-10">{unitText}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'quantity',
                          Math.min(activeService.maxUnits, Math.round((form.quantity + 1) * 10) / 10)
                        )
                      }
                      aria-label={formatText(t.booking.increaseAria, { unit: unitText })}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EFE8FC] text-[#32143F] hover:bg-[#DCCCF5] transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  {errors.quantity && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.quantity}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl bg-[#DCCCF5]/45 border border-[#DCCCF5] p-4 hover:bg-[#DCCCF5]/65 transition-colors">
                  <span className="flex items-start gap-2.5">
                    <Truck className="h-4 w-4 shrink-0 mt-0.5 text-[#32143F]" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-bold text-[#32143F]">
                        {t.booking.pickupToggle}
                      </span>
                      <span className="block text-[11px] text-[#5C3D68] mt-0.5">
                        {t.booking.pickupToggleHint}
                      </span>
                    </span>
                  </span>
                  <input
                    id="bk-pickup-toggle"
                    type="checkbox"
                    checked={form.includePickupDelivery}
                    onChange={(e) => updateField('includePickupDelivery', e.target.checked)}
                    className="h-4 w-4 mt-1 accent-[#32143F] rounded"
                  />
                </label>
              </div>

              {/* 2. Customer Info */}
              <div className="space-y-4">
                <h2 className="font-display text-base font-extrabold text-[#32143F] border-b border-[#32143F]/10 pb-2">
                  {t.booking.sectionCustomer}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-name" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.name} <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder={t.booking.namePlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="bk-whatsapp" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.whatsapp}{' '}
                      <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="bk-whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      placeholder={t.booking.whatsappPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.whatsapp && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Schedule */}
              <div className="space-y-4">
                <h2 className="font-display text-base font-extrabold text-[#32143F] border-b border-[#32143F]/10 pb-2">
                  {t.booking.sectionSchedule}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-date" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.date} <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      min={todayIso}
                      value={form.pickupDate}
                      onChange={(e) => updateField('pickupDate', e.target.value)}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.pickupDate && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.pickupDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="bk-time" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.time} <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <select
                      id="bk-time"
                      value={form.pickupTime}
                      onChange={(e) => updateField('pickupTime', e.target.value)}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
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
              </div>

              {/* 4. Pickup Address */}
              <div className="space-y-4">
                <h2 className="font-display text-base font-extrabold text-[#32143F] border-b border-[#32143F]/10 pb-2">
                  {t.booking.sectionPickup}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-district" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.district}{' '}
                      <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <select
                      id="bk-district"
                      value={form.selectedDistrict}
                      onChange={(e) =>
                        updateField('selectedDistrict', e.target.value as SelectedServiceDistrict)
                      }
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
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

                  <div>
                    <label htmlFor="bk-subdistrict" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.subDistrict}{' '}
                      <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="bk-subdistrict"
                      type="text"
                      value={form.subDistrict}
                      onChange={(e) => updateField('subDistrict', e.target.value)}
                      placeholder={t.booking.subDistrictPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.subDistrict && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.subDistrict}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-pickup" className="block text-xs font-bold text-[#32143F]">
                    {t.booking.pickup} <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <textarea
                    id="bk-pickup"
                    rows={2}
                    value={form.pickupAddress}
                    onChange={(e) => updateField('pickupAddress', e.target.value)}
                    placeholder={t.booking.pickupPlaceholder}
                    className="mt-1.5 w-full rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                  {errors.pickupAddress && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.pickupAddress}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-landmark" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.landmark}{' '}
                      <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="bk-landmark"
                      type="text"
                      value={form.addressLandmark}
                      onChange={(e) => updateField('addressLandmark', e.target.value)}
                      placeholder={t.booking.landmarkPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.addressLandmark && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.addressLandmark}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="bk-maps" className="block text-xs font-bold text-[#32143F]">
                      {t.booking.googleMaps} ({t.common.optional})
                    </label>
                    <input
                      id="bk-maps"
                      type="url"
                      value={form.googleMapsLink}
                      onChange={(e) => updateField('googleMapsLink', e.target.value)}
                      placeholder={t.booking.googleMapsPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                  </div>
                </div>
              </div>

              {/* 5. Delivery & Notes */}
              <div className="space-y-4">
                <h2 className="font-display text-base font-extrabold text-[#32143F] border-b border-[#32143F]/10 pb-2">
                  {t.booking.sectionDelivery}
                </h2>
                <div className="rounded-2xl bg-[#F7F6F8] p-4 border border-[#32143F]/10">
                  <label className="flex cursor-pointer items-center gap-3 text-xs sm:text-sm font-semibold text-[#32143F]">
                    <input
                      type="checkbox"
                      checked={form.sameDeliveryAddress}
                      onChange={(e) => updateField('sameDeliveryAddress', e.target.checked)}
                      className="h-4 w-4 accent-[#32143F] rounded"
                    />
                    <span>{t.booking.sameDelivery}</span>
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
                        className="mt-1.5 w-full rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                      />
                      {errors.deliveryAddress && (
                        <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                          {errors.deliveryAddress}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-notes" className="block text-xs font-bold text-[#32143F]">
                    {t.booking.notes} ({t.common.optional})
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder={t.booking.notesPlaceholder}
                    className="mt-1.5 w-full rounded-2xl bg-[#F7F6F8] border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:bg-white focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                </div>
              </div>

              {/* 6. Mandatory Customer Consent */}
              <div className="space-y-3 rounded-2xl border border-[#DCCCF5] bg-[#EFE8FC]/55 p-4 sm:p-5">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-[#32143F]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.booking.consent.sectionTitle}</span>
                </h2>

                <label className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-[#32143F] cursor-pointer">
                  <input
                    id="bk-accept-terms"
                    type="checkbox"
                    checked={form.acceptedTerms}
                    onChange={(e) => updateField('acceptedTerms', e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#32143F] rounded"
                  />
                  <span>
                    {t.booking.consent.termsCheckboxPrefix}
                    <a
                      href="/terms-and-conditions"
                      onClick={handleTermsLinkClick}
                      className="font-extrabold text-[#32143F] underline decoration-2 underline-offset-2 hover:text-[#5C3D68]"
                    >
                      {t.booking.consent.termsLinkText}
                    </a>
                    {t.booking.consent.termsCheckboxSuffix}
                  </span>
                </label>

                <label className="flex items-start gap-3 text-xs sm:text-sm leading-relaxed text-[#32143F] cursor-pointer">
                  <input
                    id="bk-confirm-details"
                    type="checkbox"
                    checked={form.confirmedItemDetails}
                    onChange={(e) => updateField('confirmedItemDetails', e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#32143F] rounded"
                  />
                  <span>{t.booking.consent.detailsCheckbox}</span>
                </label>

                {!hasAcceptedAllTerms ? (
                  <p
                    role="status"
                    data-testid="booking-consent-required"
                    className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-900"
                  >
                    {t.booking.consent.requiredNotice}
                  </p>
                ) : (
                  <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                    {formatText(t.booking.consent.acceptedNotice, { version: TERMS_VERSION })}
                  </p>
                )}

                {errors.consent && (
                  <p role="alert" className="text-xs font-semibold text-red-700">
                    {errors.consent}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isOutsideAreaBlocked || !hasAcceptedAllTerms}
                className={`inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full px-8 py-3.5 text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 ${
                  isOutsideAreaBlocked || !hasAcceptedAllTerms
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-[#32143F] text-white shadow-sm hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0'
                }`}
              >
                <MessageCircle
                  className={`h-4 w-4 ${
                    isOutsideAreaBlocked || !hasAcceptedAllTerms
                      ? 'text-slate-400'
                      : 'text-[#FFC3A5]'
                  }`}
                  aria-hidden="true"
                />
                <span>{t.booking.submit}</span>
              </button>
            </form>
          </div>

          {/* Right Sticky Lavender Payment Simulation Card (Spin Club style) */}
          <div className="lg:col-span-5 lg:sticky lg:top-[96px] space-y-6">
            <div className="rounded-[32px] bg-[#DCCCF5] p-6 sm:p-8 text-[#32143F] shadow-[0_24px_60px_rgba(50,20,63,0.10)]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                  {t.booking.estimateCardTitle}
                </h2>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#32143F] whitespace-nowrap">
                  {t.booking.estimateCardBadge}
                </span>
              </div>

              {/* Clean Live Breakdown Table */}
              <div className="mt-6 rounded-2xl bg-white/85 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5C3D68] border-b border-[#32143F]/10">
                  <span>{t.booking.estimateColItem}</span>
                  <span>{t.booking.estimateColCost}</span>
                </div>
                <div className="divide-y divide-[#32143F]/10 text-sm">
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="font-semibold text-[#32143F]">
                      {formatText(t.booking.estimateLaundryRow, {
                        service: localizedService.name,
                        qty: estimate.quantity,
                        unit: unitText,
                        price: formatIdr(estimate.pricePerUnit),
                      })}
                    </span>
                    <span className="font-extrabold tabular-nums whitespace-nowrap">
                      {formatIdr(estimate.laundrySubtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="font-semibold text-[#32143F]">
                      {t.booking.estimatePickupRow}
                    </span>
                    <span className="font-extrabold tabular-nums whitespace-nowrap">
                      {form.includePickupDelivery
                        ? formatIdr(estimate.pickupDeliveryFee)
                        : t.booking.estimateSelfDrop}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="font-semibold text-[#32143F]">
                      {t.booking.estimateServiceFeeRow}
                    </span>
                    <span className="font-extrabold tabular-nums whitespace-nowrap">
                      {formatIdr(estimate.serviceFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-4 bg-[#32143F] text-white">
                    <span className="font-display text-sm font-extrabold tracking-wide">
                      {t.booking.estimateTotalRow}
                    </span>
                    <span
                      key={estimate.estimatedTotal}
                      data-testid="booking-estimate-total"
                      className="font-display text-2xl font-extrabold tabular-nums animate-pop-value whitespace-nowrap"
                    >
                      {formatIdr(estimate.estimatedTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#32143F]/80">
                {t.booking.estimateDisclaimer}
              </p>
            </div>

            {/* Auto-formatted WhatsApp Summary Confirmation */}
            {summary && (
              <section
                ref={summaryRef}
                aria-label={t.booking.summary.ariaLabel}
                className="rounded-[32px] bg-[#FFC3A5] p-6 sm:p-7 text-[#32143F] shadow-md animate-fade-up"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#32143F]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-extrabold">{t.booking.summary.title}</h3>
                </div>

                <dl className="mt-4 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#32143F]/75">{t.booking.summary.nameWhatsapp}</dt>
                    <dd className="font-bold text-right">
                      {summary.fullName} · {summary.whatsapp}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#32143F]/75">{t.booking.summary.serviceEstimate}</dt>
                    <dd className="font-bold text-right">
                      {summary.serviceName} ({summary.quantity} {summary.unitLabel === 'item' ? t.common.perItem : t.common.perKg})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#32143F]/75 shrink-0">{t.booking.summary.districtSchedule}</dt>
                    <dd className="font-semibold text-right">
                      {summary.district} ({summary.subDistrict}) ·{' '}
                      <span className="whitespace-nowrap">{summary.pickupDate}</span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-[#32143F]/15 pt-2.5">
                    <dt className="font-extrabold">{t.booking.summary.totalEstimate}</dt>
                    <dd className="font-display text-lg font-extrabold tabular-nums">
                      {formatIdr(summary.estimatedTotal)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-xs text-[#32143F]/80">{t.booking.summary.helperText}</p>

                <a
                  href={summary.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#FFC3A5]" aria-hidden="true" />
                  <span>{t.booking.summary.openWhatsApp}</span>
                </a>
              </section>
            )}
          </div>
        </div>

        {/* Optional Collapsible Courier Handover Checklist */}
        <div className="mt-10">
          <button
            type="button"
            onClick={() => setShowChecklist((prev) => !prev)}
            aria-expanded={showChecklist}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DCCCF5] bg-white px-5 py-2 text-xs font-bold text-[#32143F] hover:bg-[#EFE8FC] transition-colors"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>
              {showChecklist
                ? t.booking.consent.checklistToggleHide
                : t.booking.consent.checklistToggleShow}
            </span>
          </button>

          {showChecklist && (
            <div className="mt-4">
              <CourierChecklistCard compact />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
