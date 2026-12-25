import {
  additionalFees,
  LaundryPricingEntry,
  orderedLaundryServices,
  ServiceIconKey,
  ServiceId,
} from './pricingConfig';

export type { ServiceIconKey, ServiceId };

export type PickupSlotId = 'morning' | 'afternoon' | 'evening';

/** Backwards-compatible alias referencing centralized pricingConfig entries */
export type LaundryServiceConfig = LaundryPricingEntry;

export interface SiteConfig {
  brandName: string;
  domain: string;
  tagline: string;
  serviceAreaLabel: string;
  whatsapp: {
    number: string;
    display: string;
  };
  operatingHours: {
    pickupSlotIds: PickupSlotId[];
  };
  social: {
    instagramHandle: string;
    instagramUrl: string;
  };
  location: {
    officialOutletAddress: string;
    googleMapsEmbedUrl: string;
    openStreetMapEmbedUrl: string;
    openStreetMapLinkUrl: string;
    cityLabel: string;
  };
  pricing: {
    pickupDeliveryFee: number;
    serviceFee: number;
  };
  services: LaundryPricingEntry[];
}

/** Fixed official WhatsApp number (never changes across languages) */
export const FIXED_WHATSAPP_NUMBER = '6281299961712';

/** Version tag recorded with customer booking consent */
export const TERMS_VERSION = 'v1.0';

function formatDisplayPhone(digits: string): string {
  if (digits.startsWith('62') && digits.length >= 11) {
    const rest = digits.slice(2);
    return `0${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${digits}`;
}

export const siteConfig: SiteConfig = {
  brandName: 'PickupMe Laundry',
  domain: 'pickupmelaundry.my.id',
  tagline: 'Less Laundry. More Living.',
  serviceAreaLabel: 'Malang Kota, Jawa Timur',
  whatsapp: {
    number: FIXED_WHATSAPP_NUMBER,
    display: formatDisplayPhone(FIXED_WHATSAPP_NUMBER),
  },
  operatingHours: {
    pickupSlotIds: ['morning', 'afternoon', 'evening'],
  },
  social: {
    instagramHandle: '@pickupmelaundry.mlg',
    instagramUrl: 'https://www.instagram.com/pickupmelaundry.mlg/',
  },
  location: {
    officialOutletAddress: '',
    googleMapsEmbedUrl: '',
    openStreetMapEmbedUrl:
      'https://www.openstreetmap.org/export/embed.html?bbox=112.5850%2C-8.0300%2C112.6850%2C-7.9150&layer=mapnik&marker=-7.9666%2C112.6326',
    openStreetMapLinkUrl:
      'https://www.openstreetmap.org/?mlat=-7.9666&mlon=112.6326#map=13/-7.9666/112.6326',
    cityLabel: 'Malang Kota, Jawa Timur',
  },
  pricing: {
    pickupDeliveryFee: additionalFees.pickupDelivery,
    serviceFee: additionalFees.serviceFee,
  },
  services: orderedLaundryServices,
};
