export type PricingKey =
  | 'kiloan'
  | 'express'
  | 'washIron'
  | 'bedCover'
  | 'bedsheet'
  | 'individual'
  | 'ironing';

export type ServiceId =
  | 'laundry-kiloan'
  | 'laundry-express'
  | 'cuci-dan-setrika'
  | 'bed-cover'
  | 'sprei'
  | 'laundry-satuan'
  | 'setrika-saja';

export type ServiceIconKey =
  | 'kiloan'
  | 'express'
  | 'cuci-setrika'
  | 'bed-cover'
  | 'sprei'
  | 'satuan'
  | 'setrika-saja';

export interface LaundryPricingEntry {
  key: PricingKey;
  id: ServiceId;
  name: string;
  price: number | null;
  unit: 'kg' | 'item' | null;
  available: boolean;
  icon: ServiceIconKey;
  minUnits: number;
  maxUnits: number;
  defaultUnits: number;
}

/**
 * Single centralized pricing source of truth.
 * Never duplicate nominal prices in UI components.
 */
export const laundryPricing: Record<PricingKey, LaundryPricingEntry> = {
  kiloan: {
    key: 'kiloan',
    id: 'laundry-kiloan',
    name: 'Laundry Kiloan',
    price: 8000,
    unit: 'kg',
    available: true,
    icon: 'kiloan',
    minUnits: 1,
    maxUnits: 30,
    defaultUnits: 3,
  },
  express: {
    key: 'express',
    id: 'laundry-express',
    name: 'Laundry Express',
    price: null,
    unit: null,
    available: false,
    icon: 'express',
    minUnits: 1,
    maxUnits: 15,
    defaultUnits: 3,
  },
  washIron: {
    key: 'washIron',
    id: 'cuci-dan-setrika',
    name: 'Cuci dan Setrika',
    price: 11000,
    unit: 'kg',
    available: true,
    icon: 'cuci-setrika',
    minUnits: 1,
    maxUnits: 30,
    defaultUnits: 3,
  },
  bedCover: {
    key: 'bedCover',
    id: 'bed-cover',
    name: 'Bed Cover',
    price: 37000,
    unit: 'item',
    available: true,
    icon: 'bed-cover',
    minUnits: 1,
    maxUnits: 10,
    defaultUnits: 1,
  },
  bedsheet: {
    key: 'bedsheet',
    id: 'sprei',
    name: 'Sprei',
    price: 25000,
    unit: 'item',
    available: true,
    icon: 'sprei',
    minUnits: 1,
    maxUnits: 15,
    defaultUnits: 1,
  },
  individual: {
    key: 'individual',
    id: 'laundry-satuan',
    name: 'Laundry Satuan',
    price: null,
    unit: null,
    available: false,
    icon: 'satuan',
    minUnits: 1,
    maxUnits: 20,
    defaultUnits: 1,
  },
  ironing: {
    key: 'ironing',
    id: 'setrika-saja',
    name: 'Setrika Saja',
    price: 8000,
    unit: 'kg',
    available: true,
    icon: 'setrika-saja',
    minUnits: 1,
    maxUnits: 30,
    defaultUnits: 3,
  },
};

/**
 * Flat per-transaction additional fees for Malang Kota.
 * Pickup & Delivery is round-trip (PP) and MUST NOT be multiplied by weight.
 */
export const additionalFees = {
  pickupDelivery: 10000,
  serviceFee: 2500,
} as const;

export const totalAdditionalFees =
  additionalFees.pickupDelivery + additionalFees.serviceFee;

export const orderedLaundryServices: LaundryPricingEntry[] = [
  laundryPricing.kiloan,
  laundryPricing.express,
  laundryPricing.washIron,
  laundryPricing.bedCover,
  laundryPricing.bedsheet,
  laundryPricing.individual,
  laundryPricing.ironing,
];

export const availableLaundryServices: LaundryPricingEntry[] =
  orderedLaundryServices.filter((s) => s.available);
