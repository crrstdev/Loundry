import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OUTSIDE_AREA_ERROR_MESSAGE,
  validateMalangKotaArea,
} from './areaValidation';
import {
  buildBookingSummary,
  formatServicePrice,
  validateBookingForm,
} from './whatsappBooking';

test('accepts valid Malang Kota districts and addresses', () => {
  const result = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
    deliveryAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
  });
  assert.equal(result.valid, true);
  assert.equal(result.message, '');
});

test('rejects Kota Batu and Kabupaten Malang with exact required error message', () => {
  const batuResult = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
    deliveryAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
  });
  assert.equal(batuResult.valid, false);
  assert.equal(batuResult.message, OUTSIDE_AREA_ERROR_MESSAGE);

  const kabResult = validateMalangKotaArea({
    selectedDistrict: 'Blimbing',
    pickupAddress: 'Jl. Raya Singosari No. 88',
    deliveryAddress: 'Jl. Raya Singosari No. 88',
  });
  assert.equal(kabResult.valid, false);
  assert.equal(kabResult.message, OUTSIDE_AREA_ERROR_MESSAGE);

  const explicitOutsideOption = validateMalangKotaArea({
    selectedDistrict: 'Luar Malang Kota',
    pickupAddress: 'Jl. Mawar No. 1',
    deliveryAddress: 'Jl. Mawar No. 1',
  });
  assert.equal(explicitOutsideOption.valid, false);
  assert.equal(explicitOutsideOption.message, OUTSIDE_AREA_ERROR_MESSAGE);
});

test('does not falsely reject Malang Kota street names containing Batu in compound words', () => {
  const result = validateMalangKotaArea({
    selectedDistrict: 'Blimbing',
    pickupAddress: 'Jl. Batubara No. 14, Purwantoro, Malang Kota',
    deliveryAddress: 'Jl. Batubara No. 14, Purwantoro, Malang Kota',
  });
  assert.equal(result.valid, true);
});

test('formats unconfigured service prices as Hubungi Kami and configured prices in IDR', () => {
  assert.equal(
    formatServicePrice({ pricePerUnit: null, unitLabel: 'kg' }),
    'Hubungi Kami'
  );
  assert.equal(
    formatServicePrice({ pricePerUnit: 8500, unitLabel: 'kg' }),
    'Rp 8.500 / kg'
  );
});

test('validates all booking fields and builds official WhatsApp API URL', () => {
  const invalidForm = validateBookingForm({
    fullName: '',
    whatsapp: '123',
    selectedDistrict: '',
    pickupAddress: 'abc',
    addressLandmark: '',
    serviceId: '',
    estimatedWeight: '',
    pickupDate: '',
    pickupSlot: '',
    notes: '',
    sameDeliveryAddress: true,
    deliveryAddress: '',
    applyPromo: false,
  });
  assert.equal(invalidForm.valid, false);
  assert.ok(invalidForm.errors.fullName);
  assert.ok(invalidForm.errors.whatsapp);
  assert.ok(invalidForm.errors.area);

  const validInput = {
    fullName: 'Rani Kusuma',
    whatsapp: '081234567890',
    selectedDistrict: 'Klojen' as const,
    pickupAddress: 'Jl. Ijen No. 22, Klojen, Malang Kota',
    addressLandmark: 'Rumah pagar putih di seberang taman',
    serviceId: 'wash-and-fold',
    estimatedWeight: '5 kg',
    pickupDate: '2026-12-20',
    pickupSlot: 'Pagi (08.00 – 11.00 WIB)',
    notes: 'Pisahkan baju putih',
    sameDeliveryAddress: true,
    deliveryAddress: '',
    applyPromo: true,
  };

  const validCheck = validateBookingForm(validInput);
  assert.equal(validCheck.valid, true);

  const summary = buildBookingSummary(validInput);
  assert.ok(summary.whatsappUrl.startsWith('https://wa.me/6281234567890?text='));
  assert.ok(summary.messagePreview.includes('Rani Kusuma'));
  assert.ok(summary.messagePreview.includes('Klojen'));
  assert.ok(summary.messagePreview.includes('Wash & Fold'));
  assert.ok(summary.messagePreview.includes('5 kg'));
  assert.ok(summary.messagePreview.includes('FIRST10'));
});
