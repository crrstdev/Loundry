import {
  additionalFees,
  LaundryPricingEntry,
  laundryPricing,
} from '../config/pricingConfig';

export interface PriceEstimateInput {
  service: LaundryPricingEntry;
  quantity: number;
  includePickupDelivery: boolean;
  pickupDeliveryFee?: number;
  serviceFee?: number;
}

export interface PriceEstimateResult {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitLabel: 'kg' | 'item';
  pricePerUnit: number;
  laundrySubtotal: number;
  pickupDeliveryFee: number;
  serviceFee: number;
  totalAdditionalFees: number;
  estimatedTotal: number;
  available: boolean;
}

/**
 * Formats integer rupiah amount cleanly as IDR without currency conversion.
 * Example: 36500 -> "Rp36.500"
 */
export function formatIdr(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  return `Rp${new Intl.NumberFormat('id-ID').format(safeAmount)}`;
}

/**
 * Returns formatted unit price (e.g. "Rp8.000/kg") or "-" for Coming Soon services.
 */
export function formatServicePrice(
  service: Pick<LaundryPricingEntry, 'price' | 'unit' | 'available'>
): string {
  if (!service.available || service.price === null || !service.unit) {
    return '-';
  }
  return `${formatIdr(service.price)}/${service.unit}`;
}

/**
 * Calculates order total strictly per PickupMe business rules:
 *   Total = (quantity × service.price) + (includePickup ? 10000 : 0) + 2500
 * Pickup & Delivery (PP) and Service Fee are FLAT per transaction (never multiplied by kg).
 */
export function calculateLaundryEstimate(input: PriceEstimateInput): PriceEstimateResult {
  const {
    service,
    quantity,
    includePickupDelivery,
    pickupDeliveryFee = additionalFees.pickupDelivery,
    serviceFee = additionalFees.serviceFee,
  } = input;

  if (!service.available || service.price === null || !service.unit) {
    const appliedPickup = includePickupDelivery ? pickupDeliveryFee : 0;
    return {
      serviceId: service.id,
      serviceName: service.name,
      quantity: 0,
      unitLabel: 'kg',
      pricePerUnit: 0,
      laundrySubtotal: 0,
      pickupDeliveryFee: appliedPickup,
      serviceFee,
      totalAdditionalFees: appliedPickup + serviceFee,
      estimatedTotal: appliedPickup + serviceFee,
      available: false,
    };
  }

  const safeQty = Math.max(
    service.minUnits,
    Math.min(service.maxUnits, Number.isFinite(quantity) && quantity > 0 ? quantity : service.defaultUnits)
  );
  // Allow decimal kg (e.g. 2.5 kg) rounded to 1 decimal, integer for items
  const normalizedQty =
    service.unit === 'item' ? Math.max(1, Math.round(safeQty)) : Math.round(safeQty * 10) / 10;

  const laundrySubtotal = Math.round(normalizedQty * service.price);
  const appliedPickup = includePickupDelivery ? pickupDeliveryFee : 0;
  const appliedServiceFee = serviceFee;
  const totalAdditional = appliedPickup + appliedServiceFee;
  const estimatedTotal = laundrySubtotal + totalAdditional;

  return {
    serviceId: service.id,
    serviceName: service.name,
    quantity: normalizedQty,
    unitLabel: service.unit,
    pricePerUnit: service.price,
    laundrySubtotal,
    pickupDeliveryFee: appliedPickup,
    serviceFee: appliedServiceFee,
    totalAdditionalFees: totalAdditional,
    estimatedTotal,
    available: true,
  };
}

export function getServiceById(id: string): LaundryPricingEntry {
  const values = Object.values(laundryPricing);
  return values.find((item) => item.id === id) ?? laundryPricing.kiloan;
}
