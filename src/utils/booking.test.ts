import test from 'node:test';
import assert from 'node:assert/strict';
import {
  additionalFees,
  laundryPricing,
  orderedLaundryServices,
  totalAdditionalFees,
} from '../config/pricingConfig';
import { FIXED_WHATSAPP_NUMBER, siteConfig, TERMS_VERSION } from '../config/siteConfig';
import enLocale from '../locales/en.json';
import idLocale from '../locales/id.json';
import {
  OUTSIDE_AREA_ERROR_MESSAGE,
  validateMalangKotaArea,
} from './areaValidation';
import {
  buildChecklistWhatsAppUrl,
  calculateTotalChecklistItems,
  createDefaultCourierChecklist,
  formatCourierChecklistText,
} from './courierChecklist';
import {
  calculateLaundryEstimate,
  formatIdr,
  formatServicePrice,
} from './pricingCalculator';
import {
  buildBookingSummary,
  buildContactWhatsAppUrl,
  buildServiceInquiryWhatsAppUrl,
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

  assert.equal(orderedLaundryServices.length, 7);
  assert.equal(siteConfig.services.length, 7);
  for (const service of orderedLaundryServices) {
    assert.ok(idLocale.services[service.id], `Missing ID locale for ${service.id}`);
    assert.ok(enLocale.services[service.id], `Missing EN locale for ${service.id}`);
  }
});

test('centralized laundryPricing matches official rates and Coming Soon flags', () => {
  assert.equal(laundryPricing.kiloan.price, 8000);
  assert.equal(laundryPricing.kiloan.unit, 'kg');
  assert.equal(laundryPricing.kiloan.available, true);

  assert.equal(laundryPricing.express.price, null);
  assert.equal(laundryPricing.express.available, false);

  assert.equal(laundryPricing.washIron.price, 11000);
  assert.equal(laundryPricing.washIron.unit, 'kg');
  assert.equal(laundryPricing.washIron.available, true);

  assert.equal(laundryPricing.bedCover.price, 37000);
  assert.equal(laundryPricing.bedCover.unit, 'item');
  assert.equal(laundryPricing.bedCover.available, true);

  assert.equal(laundryPricing.bedsheet.price, 25000);
  assert.equal(laundryPricing.bedsheet.unit, 'item');
  assert.equal(laundryPricing.bedsheet.available, true);

  assert.equal(laundryPricing.individual.price, null);
  assert.equal(laundryPricing.individual.available, false);

  assert.equal(laundryPricing.ironing.price, 8000);
  assert.equal(laundryPricing.ironing.unit, 'kg');
  assert.equal(laundryPricing.ironing.available, true);

  assert.equal(additionalFees.pickupDelivery, 10000);
  assert.equal(additionalFees.serviceFee, 2500);
  assert.equal(totalAdditionalFees, 12500);

  assert.equal(formatServicePrice(laundryPricing.kiloan), 'Rp8.000/kg');
  assert.equal(formatServicePrice(laundryPricing.bedCover), 'Rp37.000/item');
  assert.equal(formatServicePrice(laundryPricing.express), '-');
  assert.equal(formatServicePrice(laundryPricing.individual), '-');
});

test('calculates exact payment example and enforces flat per-transaction fees', () => {
  // Exact prompt example: Laundry Kiloan 3 kg × Rp8.000 + Rp10.000 PP + Rp2.500 = Rp36.500
  const example = calculateLaundryEstimate({
    service: laundryPricing.kiloan,
    quantity: 3,
    includePickupDelivery: true,
  });
  assert.equal(example.laundrySubtotal, 24000);
  assert.equal(example.pickupDeliveryFee, 10000);
  assert.equal(example.serviceFee, 2500);
  assert.equal(example.totalAdditionalFees, 12500);
  assert.equal(example.estimatedTotal, 36500);
  assert.equal(formatIdr(example.estimatedTotal), 'Rp36.500');

  // Flat fee check: 10 kg MUST NOT multiply pickupDelivery or serviceFee by weight
  const tenKg = calculateLaundryEstimate({
    service: laundryPricing.kiloan,
    quantity: 10,
    includePickupDelivery: true,
  });
  assert.equal(tenKg.laundrySubtotal, 80000);
  assert.equal(tenKg.pickupDeliveryFee, 10000);
  assert.equal(tenKg.serviceFee, 2500);
  assert.equal(tenKg.estimatedTotal, 92500);

  // Self drop-off omits pickupDelivery fee but keeps Rp2.500 service fee
  const selfDrop = calculateLaundryEstimate({
    service: laundryPricing.bedCover,
    quantity: 2,
    includePickupDelivery: false,
  });
  assert.equal(selfDrop.laundrySubtotal, 74000);
  assert.equal(selfDrop.pickupDeliveryFee, 0);
  assert.equal(selfDrop.serviceFee, 2500);
  assert.equal(selfDrop.estimatedTotal, 76500);

  // Unavailable (Coming Soon) service returns zero laundry subtotal
  const unavailable = calculateLaundryEstimate({
    service: laundryPricing.express,
    quantity: 3,
    includePickupDelivery: true,
  });
  assert.equal(unavailable.available, false);
  assert.equal(unavailable.laundrySubtotal, 0);
  assert.equal(unavailable.estimatedTotal, 12500);
});

test('uses fixed WhatsApp number 6281299961712 for contact and service inquiry links', () => {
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

  const inquiryUrl = buildServiceInquiryWhatsAppUrl('Laundry Express', siteConfig.whatsapp.number, 'id');
  assert.ok(inquiryUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(decodeURIComponent(inquiryUrl).includes('Laundry Express'));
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

test('rejects Coming Soon services, missing subDistrict, and builds exact bordered WhatsApp message in ID and EN', () => {
  const invalidExpress = validateBookingForm(
    {
      fullName: 'Nadia Putri',
      whatsapp: '081234567890',
      selectedDistrict: 'Klojen',
      subDistrict: '',
      pickupAddress: 'Jl. Ijen No. 22, Malang Kota',
      addressLandmark: 'Depan taman',
      googleMapsLink: '',
      sameDeliveryAddress: true,
      deliveryAddress: '',
      pickupDate: '2026-12-20',
      pickupTime: 'morning',
      serviceId: 'laundry-express',
      quantity: 3,
      includePickupDelivery: true,
      notes: '',
      acceptedTerms: false,
      confirmedItemDetails: false,
    },
    orderedLaundryServices,
    'id'
  );
  assert.equal(invalidExpress.valid, false);
  assert.equal(invalidExpress.errors.serviceId, idLocale.booking.validation.serviceId);
  assert.equal(invalidExpress.errors.subDistrict, idLocale.booking.validation.subDistrict);
  assert.equal(invalidExpress.errors.consent, idLocale.booking.validation.consent);

  const invalidIndividual = validateBookingForm(
    {
      fullName: 'Nadia Putri',
      whatsapp: '081234567890',
      selectedDistrict: 'Klojen',
      subDistrict: 'Oro-Oro Dowo',
      pickupAddress: 'Jl. Ijen No. 22, Malang Kota',
      addressLandmark: 'Depan taman',
      googleMapsLink: '',
      sameDeliveryAddress: true,
      deliveryAddress: '',
      pickupDate: '2026-12-20',
      pickupTime: 'morning',
      serviceId: 'laundry-satuan',
      quantity: 1,
      includePickupDelivery: true,
      notes: '',
      acceptedTerms: true,
      confirmedItemDetails: false,
    },
    orderedLaundryServices,
    'en'
  );
  assert.equal(invalidIndividual.valid, false);
  assert.equal(invalidIndividual.errors.serviceId, enLocale.booking.validation.serviceId);
  assert.equal(invalidIndividual.errors.consent, enLocale.booking.validation.consent);

  const validInput = {
    fullName: 'Nadia Putri',
    whatsapp: '081234567890',
    selectedDistrict: 'Lowokwaru' as const,
    subDistrict: 'Mojolangu',
    pickupAddress: 'Jl. Soekarno Hatta No. 45, Malang Kota',
    addressLandmark: 'Pagar putih sebelah minimarket',
    googleMapsLink: 'https://maps.app.goo.gl/example123',
    sameDeliveryAddress: false,
    deliveryAddress: 'Jl. Kawi No. 8, Klojen, Malang Kota',
    pickupDate: '2026-12-20',
    pickupTime: 'afternoon',
    serviceId: 'laundry-kiloan',
    quantity: 3,
    includePickupDelivery: true,
    notes: 'Pisahkan baju putih',
    acceptedTerms: true,
    confirmedItemDetails: true,
    termsVersion: TERMS_VERSION,
    consentTimestamp: '2026-12-19T12:00:00.000Z',
  };

  // Must fail when consent checkboxes are not both ticked even if all fields are valid
  const missingConsent = validateBookingForm(
    { ...validInput, acceptedTerms: false },
    orderedLaundryServices,
    'id'
  );
  assert.equal(missingConsent.valid, false);
  assert.equal(missingConsent.errors.consent, idLocale.booking.validation.consent);

  const validCheck = validateBookingForm(validInput, orderedLaundryServices, 'id');
  assert.equal(validCheck.valid, true);

  const idSummary = buildBookingSummary(validInput, siteConfig, 'id');
  assert.ok(idSummary.whatsappUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(idSummary.messagePreview.includes('━━━━━━━━━━━━━━━━━━━━'));
  assert.ok(idSummary.messagePreview.includes('🧺 BOOKING PICKUPME LAUNDRY'));
  assert.ok(idSummary.messagePreview.includes('1. DATA PELANGGAN'));
  assert.ok(idSummary.messagePreview.includes('2. DETAIL LAYANAN'));
  assert.ok(idSummary.messagePreview.includes('3. JADWAL PENJEMPUTAN'));
  assert.ok(idSummary.messagePreview.includes('4. ALAMAT PICKUP'));
  assert.ok(idSummary.messagePreview.includes('Kelurahan: Mojolangu'));
  assert.ok(idSummary.messagePreview.includes('Google Maps: https://maps.app.goo.gl/example123'));
  assert.ok(idSummary.messagePreview.includes('5. ALAMAT DELIVERY'));
  assert.ok(idSummary.messagePreview.includes('6. RINCIAN ESTIMASI BIAYA'));
  assert.ok(idSummary.messagePreview.includes('Biaya Laundry: Rp24.000'));
  assert.ok(idSummary.messagePreview.includes('Pickup & Delivery PP: Rp10.000'));
  assert.ok(idSummary.messagePreview.includes('Biaya Layanan: Rp2.500'));
  assert.ok(idSummary.messagePreview.includes('TOTAL ESTIMASI: Rp36.500'));
  assert.ok(idSummary.messagePreview.includes('7. PERSETUJUAN PELANGGAN'));
  assert.ok(idSummary.messagePreview.includes('Status persetujuan: Disetujui'));
  assert.ok(idSummary.messagePreview.includes(`Versi S&K: ${TERMS_VERSION}`));
  assert.ok(idSummary.messagePreview.includes('2026-12-19T12:00:00.000Z'));

  const enSummary = buildBookingSummary(validInput, siteConfig, 'en');
  assert.ok(enSummary.whatsappUrl.startsWith('https://wa.me/6281299961712?text='));
  assert.ok(enSummary.messagePreview.includes('1. CUSTOMER INFORMATION'));
  assert.ok(enSummary.messagePreview.includes('2. SERVICE DETAILS'));
  assert.ok(enSummary.messagePreview.includes('3. PICKUP SCHEDULE'));
  assert.ok(enSummary.messagePreview.includes('4. PICKUP ADDRESS'));
  assert.ok(enSummary.messagePreview.includes('Urban Village: Mojolangu'));
  assert.ok(enSummary.messagePreview.includes('Google Maps: https://maps.app.goo.gl/example123'));
  assert.ok(enSummary.messagePreview.includes('5. DELIVERY ADDRESS'));
  assert.ok(enSummary.messagePreview.includes('6. ESTIMATED COST BREAKDOWN'));
  assert.ok(enSummary.messagePreview.includes('Round-Trip Pickup & Delivery: Rp10.000'));
  assert.ok(enSummary.messagePreview.includes('Service Fee: Rp2.500'));
  assert.ok(enSummary.messagePreview.includes('ESTIMATED TOTAL: Rp36.500'));
  assert.ok(enSummary.messagePreview.includes('7. CUSTOMER CONSENT'));
  assert.ok(enSummary.messagePreview.includes('Consent status: Agreed'));
});

test('terms articles and courier handover checklist calculate totals and format cleanly', () => {
  assert.equal(idLocale.legal.termsArticles.length, 6);
  assert.equal(enLocale.legal.termsArticles.length, 6);

  const checklist = createDefaultCourierChecklist();
  checklist.items[0].quantity = 5; // Atasan
  checklist.items[1].quantity = 3; // Celana
  checklist.items[4].quantity = 1; // Bed Cover
  checklist.items[0].condition = 'Normal';
  checklist.bleedingRisk = 'yes';
  checklist.specialItemsNote = '1 baju merah berisiko luntur';
  checklist.customerApproved = true;
  checklist.courierName = 'Raka';
  checklist.handoverDate = '2026-12-20';
  checklist.handoverTime = '09:30';

  assert.equal(calculateTotalChecklistItems(checklist.items), 9);

  const c = idLocale.legal.checklist;
  const labels = {
    title: c.title.toUpperCase(),
    colNo: c.colNo,
    colItem: c.colItem,
    colQty: c.colQty,
    colCondition: c.colCondition,
    itemNames: c.items,
    totalLabel: c.totalLabel,
    bleedingRiskLabel: c.bleedingRiskLabel,
    bleedingYes: c.bleedingYes,
    bleedingNo: c.bleedingNo,
    specialLabel: c.specialLabel,
    customerApprovedLabel: c.customerApprovedLabel,
    approvedYes: c.approvedYes,
    approvedPending: c.approvedPending,
    courierNameLabel: c.courierNameLabel,
    dateLabel: c.dateLabel,
    timeLabel: c.timeLabel,
  };

  const formatted = formatCourierChecklistText(checklist, labels);
  assert.ok(formatted.includes('1. Atasan | 5 | Normal'));
  assert.ok(formatted.includes('Total barang: 9'));
  assert.ok(formatted.includes('Catatan pakaian berisiko luntur: Ada'));
  assert.ok(formatted.includes('Konfirmasi pelanggan: Disetujui'));
  assert.ok(formatted.includes('Nama kurir: Raka'));

  const waUrl = buildChecklistWhatsAppUrl(checklist, labels, siteConfig.whatsapp.number);
  assert.ok(waUrl.startsWith('https://wa.me/6281299961712?text='));
});
