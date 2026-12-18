import { LaundryServiceConfig, siteConfig } from '../config/siteConfig';
import {
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from './areaValidation';

export interface BookingFormInput {
  fullName: string;
  whatsapp: string;
  selectedDistrict: SelectedServiceDistrict;
  pickupAddress: string;
  addressLandmark: string;
  serviceId: string;
  estimatedWeight: string;
  pickupDate: string;
  pickupSlot: string;
  notes: string;
  sameDeliveryAddress: boolean;
  deliveryAddress: string;
  applyPromo: boolean;
}

export interface BookingValidationErrors {
  fullName?: string;
  whatsapp?: string;
  area?: string;
  pickupAddress?: string;
  addressLandmark?: string;
  serviceId?: string;
  estimatedWeight?: string;
  pickupDate?: string;
  pickupSlot?: string;
  deliveryAddress?: string;
}

export interface ValidatedBookingSummary {
  fullName: string;
  whatsapp: string;
  district: string;
  pickupAddress: string;
  addressLandmark: string;
  serviceName: string;
  priceLabel: string;
  estimatedWeight: string;
  pickupSchedule: string;
  notes: string;
  deliveryAddress: string;
  promoAppliedLabel: string | null;
  whatsappUrl: string;
  messagePreview: string;
}

export function formatServicePrice(service: Pick<LaundryServiceConfig, 'pricePerUnit' | 'unitLabel'>): string {
  if (service.pricePerUnit === null || service.pricePerUnit <= 0) {
    return 'Hubungi Kami';
  }
  const formatted = new Intl.NumberFormat('id-ID').format(service.pricePerUnit);
  return `Rp ${formatted} / ${service.unitLabel}`;
}

export function isValidIndonesianPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()+]/g, '');
  return /^(08|628|62)[0-9]{7,13}$/.test(digits);
}

export function validateBookingForm(
  input: BookingFormInput,
  services: LaundryServiceConfig[] = siteConfig.services
): {
  valid: boolean;
  errors: BookingValidationErrors;
} {
  const errors: BookingValidationErrors = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Masukkan nama lengkap Anda.';
  }

  if (!isValidIndonesianPhone(input.whatsapp.trim())) {
    errors.whatsapp = 'Masukkan nomor WhatsApp aktif yang valid (contoh: 0812xxxx).';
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
    errors.area = areaCheck.message;
  }

  if (input.pickupAddress.trim().length < 6) {
    errors.pickupAddress = 'Masukkan alamat penjemputan lengkap di Malang Kota.';
  }

  if (input.addressLandmark.trim().length < 3) {
    errors.addressLandmark = 'Tambahkan detail alamat atau patokan lokasi.';
  }

  const service = services.find((item) => item.id === input.serviceId);
  if (!service) {
    errors.serviceId = 'Pilih salah satu layanan laundry.';
  }

  if (!input.estimatedWeight.trim()) {
    errors.estimatedWeight = 'Masukkan estimasi berat atau jumlah pakaian.';
  }

  if (!input.pickupDate.trim()) {
    errors.pickupDate = 'Pilih tanggal penjemputan.';
  }

  if (!input.pickupSlot.trim()) {
    errors.pickupSlot = 'Pilih jadwal jam penjemputan.';
  }

  if (!input.sameDeliveryAddress && input.deliveryAddress.trim().length < 6) {
    errors.deliveryAddress = 'Masukkan alamat pengantaran di Malang Kota.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildBookingSummary(
  input: BookingFormInput,
  config = siteConfig
): ValidatedBookingSummary {
  const service =
    config.services.find((item) => item.id === input.serviceId) ?? config.services[0];

  const effectiveDeliveryAddress = input.sameDeliveryAddress
    ? `${input.pickupAddress.trim()} (Sama dengan alamat penjemputan)`
    : input.deliveryAddress.trim();

  const promoAppliedLabel =
    config.promo.enabled && input.applyPromo
      ? `${config.promo.headline} (Kode: ${config.promo.code})`
      : null;

  const pickupSchedule = `${input.pickupDate.trim()} · ${input.pickupSlot.trim()}`;
  const priceLabel = formatServicePrice(service);
  const notesText = input.notes.trim() || '-';

  const lines = [
    `Halo *${config.brandName}*, saya ingin memesan layanan laundry antar-jemput:`,
    '',
    `1. Nama Lengkap: ${input.fullName.trim()}`,
    `2. Nomor WhatsApp: ${input.whatsapp.trim()}`,
    `3. Kecamatan (Malang Kota): ${input.selectedDistrict}`,
    `4. Alamat Penjemputan: ${input.pickupAddress.trim()}`,
    `5. Detail & Patokan Lokasi: ${input.addressLandmark.trim()}`,
    `6. Pilihan Layanan: ${service.name} (${priceLabel})`,
    `7. Estimasi Berat / Jumlah: ${input.estimatedWeight.trim()}`,
    `8. Jadwal Penjemputan: ${pickupSchedule}`,
    `9. Alamat Pengantaran: ${effectiveDeliveryAddress}`,
    `10. Catatan Tambahan: ${notesText}`,
  ];

  if (promoAppliedLabel) {
    lines.push(`11. Klaim Promo: ${promoAppliedLabel}`);
  }

  lines.push('', 'Mohon konfirmasi jadwal penjemputan kurir. Terima kasih!');

  const messagePreview = lines.join('\n');
  const whatsappUrl = `https://wa.me/${config.whatsapp.number}?text=${encodeURIComponent(
    messagePreview
  )}`;

  return {
    fullName: input.fullName.trim(),
    whatsapp: input.whatsapp.trim(),
    district: input.selectedDistrict,
    pickupAddress: input.pickupAddress.trim(),
    addressLandmark: input.addressLandmark.trim(),
    serviceName: service.name,
    priceLabel,
    estimatedWeight: input.estimatedWeight.trim(),
    pickupSchedule,
    notes: notesText,
    deliveryAddress: effectiveDeliveryAddress,
    promoAppliedLabel,
    whatsappUrl,
    messagePreview,
  };
}

export function buildContactWhatsAppUrl(
  params: {
    name: string;
    whatsapp: string;
    email?: string;
    message: string;
  },
  whatsappNumber: string = siteConfig.whatsapp.number
): string {
  const lines = [
    `Halo *${siteConfig.brandName}*, saya ingin bertanya:`,
    '',
    `Nama: ${params.name.trim()}`,
    `WhatsApp: ${params.whatsapp.trim()}`,
    params.email?.trim() ? `Email: ${params.email.trim()}` : null,
    `Pesan: ${params.message.trim()}`,
  ].filter(Boolean);

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
