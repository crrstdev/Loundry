import { LaundryServiceConfig, PickupSlotId, siteConfig } from '../config/siteConfig';
import enLocale from '../locales/en.json';
import idLocale from '../locales/id.json';
import type { SupportedLanguage, TranslationDict } from '../contexts/LanguageContext';
import {
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from './areaValidation';
import { calculateLaundryEstimate, formatIdr, formatServicePrice } from './pricingCalculator';

export { formatServicePrice };

const LOCALE_MAP: Record<SupportedLanguage, TranslationDict> = {
  id: idLocale,
  en: enLocale,
};

export interface BookingFormInput {
  fullName: string;
  whatsapp: string;
  selectedDistrict: SelectedServiceDistrict;
  pickupAddress: string;
  addressLandmark: string;
  sameDeliveryAddress: boolean;
  deliveryAddress: string;
  pickupDate: string;
  pickupTime: string;
  serviceId: string;
  estimatedWeight: string;
  notes: string;
}

export interface BookingValidationErrors {
  fullName?: string;
  whatsapp?: string;
  area?: string;
  pickupAddress?: string;
  addressLandmark?: string;
  deliveryAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  serviceId?: string;
  estimatedWeight?: string;
}

export interface ValidatedBookingSummary {
  fullName: string;
  whatsapp: string;
  district: string;
  pickupAddress: string;
  addressLandmark: string;
  deliveryAddress: string;
  pickupSchedule: string;
  serviceName: string;
  priceLabel: string;
  estimatedWeight: string;
  estimatedCostText: string;
  notes: string;
  whatsappUrl: string;
  messagePreview: string;
}

export function isValidIndonesianPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()+]/g, '');
  return /^(08|628|62)[0-9]{7,13}$/.test(digits);
}

function getLocalizedServiceName(
  service: LaundryServiceConfig,
  dict: TranslationDict
): string {
  const localized = dict.services[service.id as keyof typeof dict.services];
  return localized?.name ?? service.name;
}

function getLocalizedSlotLabel(slotValue: string, dict: TranslationDict): string {
  if (slotValue === 'morning' || slotValue === 'afternoon' || slotValue === 'evening') {
    return dict.pickupSlots[slotValue as PickupSlotId];
  }
  return slotValue;
}

function parseNumericWeight(raw: string): number | null {
  const normalized = raw.replace(',', '.');
  const match = normalized.match(/\d+(\.\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function validateBookingForm(
  input: BookingFormInput,
  services: LaundryServiceConfig[] = siteConfig.services,
  language: SupportedLanguage = 'id'
): {
  valid: boolean;
  errors: BookingValidationErrors;
} {
  const dict = LOCALE_MAP[language];
  const errors: BookingValidationErrors = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = dict.booking.validation.fullName;
  }

  if (!isValidIndonesianPhone(input.whatsapp.trim())) {
    errors.whatsapp = dict.booking.validation.whatsapp;
  }

  const effectiveDeliveryAddress = input.sameDeliveryAddress
    ? input.pickupAddress
    : input.deliveryAddress;

  const areaCheck = validateMalangKotaArea({
    selectedDistrict: input.selectedDistrict,
    pickupAddress: input.pickupAddress,
    deliveryAddress: effectiveDeliveryAddress,
  });

  if (!areaCheck.valid) {
    errors.area =
      areaCheck.code === 'OUTSIDE_AREA'
        ? dict.booking.outsideAreaTitle
        : dict.booking.selectDistrictError;
  }

  if (input.pickupAddress.trim().length < 6) {
    errors.pickupAddress = dict.booking.validation.pickupAddress;
  }

  if (input.addressLandmark.trim().length < 3) {
    errors.addressLandmark = dict.booking.validation.addressLandmark;
  }

  if (!input.sameDeliveryAddress && input.deliveryAddress.trim().length < 6) {
    errors.deliveryAddress = dict.booking.validation.deliveryAddress;
  }

  if (!input.pickupDate.trim()) {
    errors.pickupDate = dict.booking.validation.pickupDate;
  }

  if (!input.pickupTime.trim()) {
    errors.pickupTime = dict.booking.validation.pickupTime;
  }

  const service = services.find((item) => item.id === input.serviceId);
  if (!service) {
    errors.serviceId = dict.booking.validation.serviceId;
  }

  if (!input.estimatedWeight.trim()) {
    errors.estimatedWeight = dict.booking.validation.estimatedWeight;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildBookingSummary(
  input: BookingFormInput,
  config = siteConfig,
  language: SupportedLanguage = 'id'
): ValidatedBookingSummary {
  const dict = LOCALE_MAP[language];
  const wm = dict.whatsappMessages;

  const service =
    config.services.find((item) => item.id === input.serviceId) ?? config.services[0];
  const serviceName = getLocalizedServiceName(service, dict);
  const pickupTimeLabel = getLocalizedSlotLabel(input.pickupTime.trim(), dict);

  const effectiveDeliveryAddress = input.sameDeliveryAddress
    ? `${input.pickupAddress.trim()} (${wm.sameAsPickup})`
    : input.deliveryAddress.trim();

  const pickupSchedule = `${input.pickupDate.trim()} · ${pickupTimeLabel}`;
  const priceLabel = formatServicePrice(service);
  const notesText = input.notes.trim() || '-';

  const parsedUnits = parseNumericWeight(input.estimatedWeight);
  const estimatedCostText = parsedUnits
    ? `${formatIdr(
        calculateLaundryEstimate({
          service,
          units: parsedUnits,
          includePickupDelivery: true,
          pickupDeliveryFee: config.pricing.pickupDeliveryFee,
          freePickupThresholdKg: config.pricing.freePickupThresholdKg,
        }).estimatedTotal
      )} (${wm.estimateDisclaimer})`
    : wm.labelEstimateFallback;

  const greeting = wm.greeting.replace('{brandName}', config.brandName);

  const lines = [
    greeting,
    '',
    wm.sectionCustomer,
    `- ${wm.labelName}: ${input.fullName.trim()}`,
    `- ${wm.labelWhatsapp}: ${input.whatsapp.trim()}`,
    '',
    wm.sectionPickup,
    `- ${wm.labelDistrict}: ${input.selectedDistrict}`,
    `- ${wm.labelPickupAddress}: ${input.pickupAddress.trim()}`,
    `- ${wm.labelLandmark}: ${input.addressLandmark.trim()}`,
    `- ${wm.labelPickupDate}: ${input.pickupDate.trim()}`,
    `- ${wm.labelPickupTime}: ${pickupTimeLabel}`,
    '',
    wm.sectionLaundry,
    `- ${wm.labelService}: ${serviceName}`,
    `- ${wm.labelWeight}: ${input.estimatedWeight.trim()}`,
    `- ${wm.labelNotes}: ${notesText}`,
    '',
    wm.sectionDelivery,
    `- ${wm.labelDeliveryAddress}: ${effectiveDeliveryAddress}`,
    '',
    wm.sectionCost,
    `- ${wm.labelRate}: ${priceLabel}`,
    `- ${wm.labelEstimate}: ${estimatedCostText}`,
    '',
    wm.sectionConfirm,
    wm.confirmText,
    `${wm.websiteLabel}: https://${config.domain}`,
  ];

  const messagePreview = lines.join('\n');
  const whatsappUrl = `https://wa.me/${config.whatsapp.number}?text=${encodeURIComponent(
    messagePreview
  )}`;

  return {
    fullName: input.fullName.trim(),
    whatsapp: input.whatsapp.trim(),
    district: input.selectedDistrict,
    pickupAddress: input.pickupAddress.trim(),
    addressLandmark: input.addressLandmark.trim(),
    deliveryAddress: effectiveDeliveryAddress,
    pickupSchedule,
    serviceName,
    priceLabel,
    estimatedWeight: input.estimatedWeight.trim(),
    estimatedCostText,
    notes: notesText,
    whatsappUrl,
    messagePreview,
  };
}

export function buildContactWhatsAppUrl(
  params: {
    name: string;
    whatsapp: string;
    email?: string;
    message: string;
  },
  whatsappNumber: string = siteConfig.whatsapp.number,
  language: SupportedLanguage = 'id'
): string {
  const wm = LOCALE_MAP[language].whatsappMessages;
  const greeting = wm.contactGreeting.replace('{brandName}', siteConfig.brandName);
  const lines = [
    greeting,
    '',
    `${wm.contactName}: ${params.name.trim()}`,
    `${wm.contactWhatsapp}: ${params.whatsapp.trim()}`,
    params.email?.trim() ? `${wm.contactEmail}: ${params.email.trim()}` : null,
    `${wm.contactMessage}: ${params.message.trim()}`,
  ].filter(Boolean);

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
