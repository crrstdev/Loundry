import { LaundryServiceConfig, siteConfig } from '../config/siteConfig';

export interface PriceEstimateInput {
  service: LaundryServiceConfig;
  units: number;
  includePickupDelivery: boolean;
  pickupDeliveryFee?: number;
  freePickupThresholdKg?: number;
}

export interface PriceEstimateResult {
  serviceName: string;
  units: number;
  unitLabel: 'kg' | 'item';
  pricePerUnit: number;
  baseSubtotal: number;
  additionalFee: number;
  pickupFeeApplied: number;
  isFreePickupQualified: boolean;
  estimatedTotal: number;
  disclaimer: string;
}

export function formatIdr(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  return `Rp ${new Intl.NumberFormat('id-ID').format(safeAmount)}`;
}

export function formatServicePrice(
  service: Pick<LaundryServiceConfig, 'pricePerUnit' | 'unitLabel'>
): string {
  return `${formatIdr(service.pricePerUnit)} / ${service.unitLabel}`;
}

export function calculateLaundryEstimate(input: PriceEstimateInput): PriceEstimateResult {
  const {
    service,
    units,
    includePickupDelivery,
    pickupDeliveryFee = siteConfig.pricing.pickupDeliveryFee,
    freePickupThresholdKg = siteConfig.pricing.freePickupThresholdKg,
  } = input;

  const clampedUnits = Math.max(
    service.minUnits,
    Math.min(service.maxUnits, Math.round(Number.isFinite(units) ? units : service.defaultUnits))
  );

  const baseSubtotal = clampedUnits * service.pricePerUnit;
  const additionalFee = service.expressSurcharge ?? 0;

  const isFreePickupQualified =
    includePickupDelivery &&
    service.unitLabel === 'kg' &&
    clampedUnits >= freePickupThresholdKg;

  const pickupFeeApplied =
    !includePickupDelivery || isFreePickupQualified ? 0 : pickupDeliveryFee;

  const estimatedTotal = baseSubtotal + additionalFee + pickupFeeApplied;

  return {
    serviceName: service.name,
    units: clampedUnits,
    unitLabel: service.unitLabel,
    pricePerUnit: service.pricePerUnit,
    baseSubtotal,
    additionalFee,
    pickupFeeApplied,
    isFreePickupQualified,
    estimatedTotal,
    disclaimer: siteConfig.pricing.disclaimer,
  };
}
