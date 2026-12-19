export type ServiceIconKey =
  | 'kiloan'
  | 'express'
  | 'cuci-setrika'
  | 'setrika-saja'
  | 'bed-cover'
  | 'sprei'
  | 'satuan';

export type PickupSlotId = 'morning' | 'afternoon' | 'evening';

export type ServiceId =
  | 'laundry-kiloan'
  | 'laundry-express'
  | 'cuci-dan-setrika'
  | 'setrika-saja'
  | 'bed-cover'
  | 'sprei'
  | 'laundry-satuan';

export interface LaundryServiceConfig {
  id: ServiceId;
  name: string;
  icon: ServiceIconKey;
  /** Configurable price in IDR per unit (kg or item) */
  pricePerUnit: number;
  unitLabel: 'kg' | 'item';
  minUnits: number;
  maxUnits: number;
  defaultUnits: number;
  expressSurcharge?: number;
}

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
    freePickupThresholdKg: number;
    disclaimer: string;
  };
  services: LaundryServiceConfig[];
}

/** Fixed official WhatsApp number (never changes across languages) */
export const FIXED_WHATSAPP_NUMBER = '6281299961712';

function formatDisplayPhone(digits: string): string {
  if (digits.startsWith('62') && digits.length >= 11) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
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
    instagramUrl: 'https://instagram.com/pickupmelaundry.mlg',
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
    pickupDeliveryFee: 5000,
    freePickupThresholdKg: 8,
    disclaimer: 'Harga akhir akan dikonfirmasi kembali setelah penimbangan aktual.',
  },
  services: [
    {
      id: 'laundry-kiloan',
      name: 'Laundry Kiloan',
      icon: 'kiloan',
      pricePerUnit: 7000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 5,
    },
    {
      id: 'laundry-express',
      name: 'Laundry Express',
      icon: 'express',
      pricePerUnit: 14000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 15,
      defaultUnits: 4,
      expressSurcharge: 0,
    },
    {
      id: 'cuci-dan-setrika',
      name: 'Cuci dan Setrika',
      icon: 'cuci-setrika',
      pricePerUnit: 9000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 6,
    },
    {
      id: 'setrika-saja',
      name: 'Setrika Saja',
      icon: 'setrika-saja',
      pricePerUnit: 6000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 5,
    },
    {
      id: 'bed-cover',
      name: 'Bed Cover',
      icon: 'bed-cover',
      pricePerUnit: 25000,
      unitLabel: 'item',
      minUnits: 1,
      maxUnits: 10,
      defaultUnits: 1,
    },
    {
      id: 'sprei',
      name: 'Sprei',
      icon: 'sprei',
      pricePerUnit: 15000,
      unitLabel: 'item',
      minUnits: 1,
      maxUnits: 10,
      defaultUnits: 2,
    },
    {
      id: 'laundry-satuan',
      name: 'Laundry Satuan',
      icon: 'satuan',
      pricePerUnit: 12000,
      unitLabel: 'item',
      minUnits: 1,
      maxUnits: 20,
      defaultUnits: 3,
    },
  ],
};
