import test from 'node:test';
import assert from 'node:assert/strict';
import { siteConfig } from '../config/siteConfig';
import {
  OUTSIDE_AREA_ERROR_MESSAGE,
  validateMalangKotaArea,
} from './areaValidation';
import { calculateLaundryEstimate, formatIdr } from './pricingCalculator';
import {
  buildBookingSummary,
  validateBookingForm,
} from './whatsappBooking';

test('accepts valid Malang Kota districts and addresses', () => {
  const result = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
    deliveryAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
  });
  assert.equal(result.valid, true);
});

test('rejects Kota Batu and Kabupaten Malang with exact error message', () => {
  const batu = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
    deliveryAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
  });
  assert.equal(batu.valid, false);
  assert.equal(batu.message, OUTSIDE_AREA_ERROR_MESSAGE);

  const kab = validateMalangKotaArea({
    selectedDistrict: 'Blimbing',
    pickupAddress: 'Jl. Raya Singosari No. 88',
    deliveryAddress: 'Jl. Raya Singosari No. 88',
  });
  assert.equal(kab.valid, false);
  assert.equal(kab.message, OUTSIDE_AREA_ERROR_MESSAGE);
});

test('calculates laundry pricing accurately including free pickup threshold', () => {
  const kiloan = siteConfig.services.find((s) => s.id === 'laundry-kiloan')!;
  const underThreshold = calculateLaundryEstimate({
    service: kiloan,
    units: 5,
    includePickupDelivery: true,
    pickupDeliveryFee: 5000,
    freePickupThresholdKg: 8,
  });
  assert.equal(underThreshold.baseSubtotal, 35000);
  assert.equal(underThreshold.pickupFeeApplied, 5000);
  assert.equal(underThreshold.estimatedTotal, 40000);
  assert.equal(underThreshold.isFreePickupQualified, false);

  const overThreshold = calculateLaundryEstimate({
    service: kiloan,
    units: 8,
    includePickupDelivery: true,
    pickupDeliveryFee: 5000,
    freePickupThresholdKg: 8,
  });
  assert.equal(overThreshold.baseSubtotal, 56000);
  assert.equal(overThreshold.pickupFeeApplied, 0);
  assert.equal(overThreshold.estimatedTotal, 56000);
  assert.equal(overThreshold.isFreePickupQualified, true);

  const withoutDelivery = calculateLaundryEstimate({
    service: kiloan,
    units: 4,
    includePickupDelivery: false,
    pickupDeliveryFee: 5000,
    freePickupThresholdKg: 8,
  });
  assert.equal(withoutDelivery.pickupFeeApplied, 0);
  assert.equal(withoutDelivery.estimatedTotal, 28000);
});

test('formats IDR currency and builds 10-field WhatsApp booking URL', () => {
  assert.equal(formatIdr(42000), 'Rp 42.000');

  const invalid = validateBookingForm({
    fullName: '',
    whatsapp: '12',
    selectedDistrict: '',
    pickupAddress: '',
    addressLandmark: '',
    sameDeliveryAddress: true,
    deliveryAddress: '',
    pickupDate: '',
    pickupTime: '',
    serviceId: '',
    estimatedWeight: '',
    notes: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.pickupDate);
  assert.ok(invalid.errors.pickupTime);

  const validInput = {
    fullName: 'Nadia Putri',
    whatsapp: '081234567890',
    selectedDistrict: 'Klojen' as const,
    pickupAddress: 'Jl. Ijen No. 22, Klojen, Malang Kota',
    addressLandmark: 'Depan taman kota',
    sameDeliveryAddress: false,
    deliveryAddress: 'Jl. Kawi No. 8, Klojen, Malang Kota',
    pickupDate: '2026-12-20',
    pickupTime: 'Siang (12.00 – 15.00 WIB)',
    serviceId: 'cuci-dan-setrika',
    estimatedWeight: '6 kg',
    notes: 'Pisahkan baju putih',
  };

  const validation = validateBookingForm(validInput);
  assert.equal(validation.valid, true);

  const summary = buildBookingSummary(validInput);
  assert.ok(summary.whatsappUrl.startsWith(`https://wa.me/${siteConfig.whatsapp.number}?text=`));
  assert.ok(summary.messagePreview.includes('Nadia Putri'));
  assert.ok(summary.messagePreview.includes('Cuci dan Setrika'));
  assert.ok(summary.messagePreview.includes('pickupmelaundry.my.id'));
});
