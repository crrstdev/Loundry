import {
  additionalFees,
  LaundryPricingEntry,
  orderedLaundryServices,
} from '../config/pricingConfig';
import { PickupSlotId, siteConfig, TERMS_VERSION } from '../config/siteConfig';
import type { SupportedLanguage, TranslationDict } from '../contexts/LanguageContext';
import enLocale from '../locales/en.json';
import idLocale from '../locales/id.json';
import {
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from './areaValidation';
import {
  calculateLaundryEstimate,
  formatIdr,
  formatServicePrice,
} from './pricingCalculator';

export { formatServicePrice };

const LOCALE_MAP: Record<SupportedLanguage, TranslationDict> = {
  id: idLocale,
  en: enLocale,
};

export interface BookingFormInput {
  fullName: string;
  whatsapp: string;
  selectedDistrict: SelectedServiceDistrict;
  subDistrict: string;
  pickupAddress: string;
  addressLandmark: string;
  googleMapsLink: string;
  sameDeliveryAddress: boolean;
  deliveryAddress: string;
  pickupDate: string;
  pickupTime: string;
  serviceId: string;
  quantity: number;
  includePickupDelivery: boolean;
  notes: string;
  acceptedTerms: boolean;
  confirmedItemDetails: boolean;
  consentTimestamp?: string;
  termsVersion?: string;
}

export interface BookingValidationErrors {
  fullName?: string;
  whatsapp?: string;
  area?: string;
  subDistrict?: string;
  pickupAddress?: string;
  addressLandmark?: string;
  deliveryAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  serviceId?: string;
  quantity?: string;
  consent?: string;
}

export interface ValidatedBookingSummary {
  fullName: string;
  whatsapp: string;
  district: string;
  subDistrict: string;
  pickupAddress: string;
  addressLandmark: string;
  googleMapsLink: string;
  deliveryAddress: string;
  pickupDate: string;
  pickupTimeLabel: string;
  pickupSchedule: string;
  serviceName: string;
  priceLabel: string;
  unitLabel: 'kg' | 'item';
  quantity: number;
  weightDisplay: string;
  itemCountDisplay: string;
  laundrySubtotal: number;
  pickupDeliveryFee: number;
  serviceFee: number;
  estimatedTotal: number;
  notes: string;
  termsVersion: string;
  consentTimestamp: string;
  whatsappUrl: string;
  messagePreview: string;
}

export function isValidIndonesianPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()+]/g, '');
  return /^(08|628|62)[0-9]{7,13}$/.test(digits);
}

function getLocalizedServiceName(
  service: LaundryPricingEntry,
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

export function validateBookingForm(
  input: BookingFormInput,
  services: LaundryPricingEntry[] = orderedLaundryServices,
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

  if (input.subDistrict.trim().length < 2) {
    errors.subDistrict = dict.booking.validation.subDistrict;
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
  if (!service || !service.available || service.price === null) {
    errors.serviceId = dict.booking.validation.serviceId;
  }

  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    errors.quantity = dict.booking.validation.quantity;
  }

  if (!input.acceptedTerms || !input.confirmedItemDetails) {
    errors.consent = dict.booking.validation.consent;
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

  const selected = config.services.find((item) => item.id === input.serviceId);
  const service =
    selected && selected.available
      ? selected
      : config.services.find((item) => item.available)!;

  const serviceName = getLocalizedServiceName(service, dict);
  const pickupTimeLabel = getLocalizedSlotLabel(input.pickupTime.trim(), dict);

  const estimate = calculateLaundryEstimate({
    service,
    quantity: input.quantity,
    includePickupDelivery: input.includePickupDelivery,
    pickupDeliveryFee: additionalFees.pickupDelivery,
    serviceFee: additionalFees.serviceFee,
  });

  const effectiveDeliveryAddress = input.sameDeliveryAddress
    ? `${input.pickupAddress.trim()} (${wm.sameAsPickup})`
    : input.deliveryAddress.trim();

  const pickupSchedule = `${input.pickupDate.trim()} · ${pickupTimeLabel}`;
  const priceLabel = formatServicePrice(service);
  const notesText = input.notes.trim() || '-';
  const mapsText = input.googleMapsLink.trim() || '-';
  const weightDisplay = estimate.unitLabel === 'kg' ? `${estimate.quantity} kg` : '-';
  const itemCountDisplay = estimate.unitLabel === 'item' ? `${estimate.quantity} item` : '-';

  const pickupFeeLine = input.includePickupDelivery
    ? `${wm.labelPickupFee}: ${formatIdr(estimate.pickupDeliveryFee)}`
    : `${wm.labelPickupFee}: ${wm.selfDropLabel} (${formatIdr(0)})`;

  const termsVersion = input.termsVersion || TERMS_VERSION;
  const consentTimestamp = input.consentTimestamp || new Date().toISOString();

  const lines = [
    '━━━━━━━━━━━━━━━━━━━━',
    wm.headerTitle,
    '━━━━━━━━━━━━━━━━━━━━',
    '',
    wm.introLine1,
    wm.introLine2,
    '',
    wm.sectionCustomer,
    `${wm.labelName}: ${input.fullName.trim()}`,
    `${wm.labelWhatsapp}: ${input.whatsapp.trim()}`,
    '',
    wm.sectionService,
    `${wm.labelService}: ${serviceName}`,
    `${wm.labelWeight}: ${weightDisplay}`,
    `${wm.labelItemCount}: ${itemCountDisplay}`,
    '',
    wm.sectionSchedule,
    `${wm.labelDate}: ${input.pickupDate.trim()}`,
    `${wm.labelTime}: ${pickupTimeLabel}`,
    '',
    wm.sectionPickup,
    `${wm.labelAddress}: ${input.pickupAddress.trim()}`,
    `${wm.labelDistrict}: ${input.selectedDistrict}`,
    `${wm.labelSubDistrict}: ${input.subDistrict.trim()}`,
    `${wm.labelLandmark}: ${input.addressLandmark.trim()}`,
    `${wm.labelMaps}: ${mapsText}`,
    '',
    wm.sectionDelivery,
    `${wm.labelAddress}: ${effectiveDeliveryAddress}`,
    `${wm.labelNotes}: ${notesText}`,
    '',
    wm.sectionCost,
    `${wm.labelLaundryCost}: ${formatIdr(estimate.laundrySubtotal)}`,
    pickupFeeLine,
    `${wm.labelServiceFee}: ${formatIdr(estimate.serviceFee)}`,
    `${wm.labelTotalEstimate}: ${formatIdr(estimate.estimatedTotal)}`,
    '',
    wm.sectionConsent,
    `${wm.labelConsentStatus}: ${wm.consentStatusAccepted}`,
    `${wm.labelConsentItems}: ${wm.consentItemsYes}`,
    `${wm.labelTermsVersion}: ${termsVersion}`,
    `${wm.labelConsentTime}: ${consentTimestamp}`,
    '',
    '━━━━━━━━━━━━━━━━━━━━',
    wm.confirmHeading,
    `1. ${wm.confirmItem1}`,
    `2. ${wm.confirmItem2}`,
    `3. ${wm.confirmItem3}`,
    `4. ${wm.confirmItem4}`,
    '',
    wm.thanks,
    '',
    wm.footerBrand,
    wm.footerTagline,
    '━━━━━━━━━━━━━━━━━━━━',
  ];

  const messagePreview = lines.join('\n');
  const whatsappUrl = `https://wa.me/${config.whatsapp.number}?text=${encodeURIComponent(
    messagePreview
  )}`;

  return {
    fullName: input.fullName.trim(),
    whatsapp: input.whatsapp.trim(),
    district: input.selectedDistrict,
    subDistrict: input.subDistrict.trim(),
    pickupAddress: input.pickupAddress.trim(),
    addressLandmark: input.addressLandmark.trim(),
    googleMapsLink: mapsText,
    deliveryAddress: effectiveDeliveryAddress,
    pickupDate: input.pickupDate.trim(),
    pickupTimeLabel,
    pickupSchedule,
    serviceName,
    priceLabel,
    unitLabel: estimate.unitLabel,
    quantity: estimate.quantity,
    weightDisplay,
    itemCountDisplay,
    laundrySubtotal: estimate.laundrySubtotal,
    pickupDeliveryFee: estimate.pickupDeliveryFee,
    serviceFee: estimate.serviceFee,
    estimatedTotal: estimate.estimatedTotal,
    notes: notesText,
    termsVersion,
    consentTimestamp,
    whatsappUrl,
    messagePreview,
  };
}

export function buildServiceInquiryWhatsAppUrl(
  serviceName: string,
  whatsappNumber: string = siteConfig.whatsapp.number,
  language: SupportedLanguage = 'id'
): string {
  const template = LOCALE_MAP[language].whatsappMessages.serviceInquiry;
  const text = template.replace('{service}', serviceName);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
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
