import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED_WHATSAPP_NUMBER, siteConfig } from '../config/siteConfig';
import enLocale from '../locales/en.json';
import idLocale from '../locales/id.json';
import {
  OUTSIDE_AREA_ERROR_MESSAGE,
  validateMalangKotaArea,
} from './areaValidation';
import { calculateLaundryEstimate, formatIdr } from './pricingCalculator';
import {
  buildBookingSummary,
  buildContactWhatsAppUrl,
  validateBookingForm,
} from './whatsappBooking';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object') return [];
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectKeys(item, `${prefix}[${idx}]`));
  }
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    keys.push(path);
    if (v && typeof v === 'object') {
      keys.push(...collectKeys(v, path));
    }
  }
  return keys;
}

test('id.json and en.json have identical key structures and cover all 7 services', () => {
  const idKeys = collectKeys(idLocale).sort();
  const enKeys = collectKeys(enLocale).sort();
  assert.deepEqual(idKeys, enKeys);

  assert.equal(siteConfig.services.length, 7);
  for (const service of siteConfig.services) {
    assert.ok(idLocale.services[service.id], `Missing ID locale for ${service.id}`);
    assert.ok(enLocale.services[service.id], `Missing EN locale for ${service.id}`);
  }
});

test('uses fixed WhatsApp number 6281299961712 for both languages', () => {
  assert.equal(FIXED_WHATSAPP_NUMBER, '6281299961712');
  assert.equal(siteConfig.whatsapp.number, '6281299961712');

  const idContactUrl = buildContactWhatsAppUrl(
    { name: 'Rina', whatsapp: '081234567890', message: 'Halo admin' },
    siteConfig.whatsapp.number,
    'id'
  );
  const enContactUrl = buildContactWhatsAppUrl(
    { name: 'Rina', whatsapp: '081234567890', message: 'Hello admin' },
    siteConfig.whatsapp.number,
    'en'
  );
  assert.ok(idContactUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(enContactUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(decodeURIComponent(idContactUrl).includes('saya ingin bertanya'));
  assert.ok(decodeURIComponent(enContactUrl).includes('I have a question'));
});

test('accepts valid Malang Kota districts and rejects outside areas', () => {
  const valid = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
    deliveryAddress: 'Jl. Soekarno Hatta No. 45, Mojolangu, Malang',
  });
  assert.equal(valid.valid, true);

  const batu = validateMalangKotaArea({
    selectedDistrict: 'Lowokwaru',
    pickupAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
    deliveryAddress: 'Jl. Panglima Sudirman No. 12, Kota Batu',
  });
  assert.equal(batu.valid, false);
  assert.equal(batu.code, 'OUTSIDE_AREA');
  assert.equal(batu.message, OUTSIDE_AREA_ERROR_MESSAGE);

  const kab = validateMalangKotaArea({
    selectedDistrict: 'Blimbing',
    pickupAddress: 'Jl. Raya Singosari No. 88',
    deliveryAddress: 'Jl. Raya Singosari No. 88',
  });
  assert.equal(kab.valid, false);
  assert.equal(kab.code, 'OUTSIDE_AREA');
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

  const overThreshold = calculateLaundryEstimate({
    service: kiloan,
    units: 8,
    includePickupDelivery: true,
    pickupDeliveryFee: 5000,
    freePickupThresholdKg: 8,
  });
  assert.equal(overThreshold.pickupFeeApplied, 0);
  assert.equal(overThreshold.estimatedTotal, 56000);
  assert.equal(formatIdr(42000), 'Rp 42.000');
});

test('builds structured WhatsApp booking messages in both Indonesian and English', () => {
  const invalidEn = validateBookingForm(
    {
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
    },
    siteConfig.services,
    'en'
  );
  assert.equal(invalidEn.valid, false);
  assert.equal(invalidEn.errors.fullName, enLocale.booking.validation.fullName);
  assert.equal(invalidEn.errors.area, enLocale.booking.selectDistrictError);

  const validInput = {
    fullName: 'Nadia Putri',
    whatsapp: '081234567890',
    selectedDistrict: 'Klojen' as const,
    pickupAddress: 'Jl. Ijen No. 22, Klojen, Malang Kota',
    addressLandmark: 'Depan taman kota',
    sameDeliveryAddress: false,
    deliveryAddress: 'Jl. Kawi No. 8, Klojen, Malang Kota',
    pickupDate: '2026-12-20',
    pickupTime: 'afternoon',
    serviceId: 'cuci-dan-setrika',
    estimatedWeight: '6 kg',
    notes: 'Pisahkan baju putih',
  };

  const idSummary = buildBookingSummary(validInput, siteConfig, 'id');
  assert.ok(idSummary.whatsappUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(idSummary.messagePreview.includes('*Informasi Pelanggan*'));
  assert.ok(idSummary.messagePreview.includes('*Detail Penjemputan*'));
  assert.ok(idSummary.messagePreview.includes('*Detail Laundry*'));
  assert.ok(idSummary.messagePreview.includes('*Detail Pengantaran*'));
  assert.ok(idSummary.messagePreview.includes('*Estimasi Biaya*'));
  assert.ok(idSummary.messagePreview.includes('*Permintaan Konfirmasi*'));
  assert.ok(idSummary.messagePreview.includes('Cuci dan Setrika'));
  assert.ok(idSummary.messagePreview.includes('Siang (12.00 – 15.00 WIB)'));

  const enSummary = buildBookingSummary(validInput, siteConfig, 'en');
  assert.ok(enSummary.whatsappUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(enSummary.messagePreview.includes('*Customer Information*'));
  assert.ok(enSummary.messagePreview.includes('*Pickup Details*'));
  assert.ok(enSummary.messagePreview.includes('*Laundry Details*'));
  assert.ok(enSummary.messagePreview.includes('*Delivery Details*'));
  assert.ok(enSummary.messagePreview.includes('*Estimated Cost*'));
  assert.ok(enSummary.messagePreview.includes('*Confirmation Request*'));
  assert.ok(enSummary.messagePreview.includes('Wash and Iron'));
  assert.ok(enSummary.messagePreview.includes('Afternoon (12:00 – 15:00 WIB)'));
});
