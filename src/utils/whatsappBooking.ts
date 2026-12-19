import { LaundryServiceConfig, siteConfig } from '../config/siteConfig';
import {
  SelectedServiceDistrict,
  validateMalangKotaArea,
} from './areaValidation';
import { formatServicePrice } from './pricingCalculator';

export { formatServicePrice };

export interface BookingFormInput {
  fullName: string;
  whatsapp: string;
  selectedDistrict: SelectedServiceDistrict;
  pickupAddress: string;
  addressLandmark: string;
  sameDeliveryAddress: boolean;
  deliveryAddress: string;
  pickupDate: string;
  pickupTime: string;
  serviceId: string;
  estimatedWeight: string;
  notes: string;
}

export interface BookingValidationErrors {
  fullName?: string;
  whatsapp?: string;
  area?: string;
  pickupAddress?: string;
  addressLandmark?: string;
  deliveryAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  serviceId?: string;
  estimatedWeight?: string;
}

export interface ValidatedBookingSummary {
  fullName: string;
  whatsapp: string;
  district: string;
  pickupAddress: string;
  addressLandmark: string;
  deliveryAddress: string;
  pickupSchedule: string;
  serviceName: string;
  priceLabel: string;
  estimatedWeight: string;
  notes: string;
  whatsappUrl: string;
  messagePreview: string;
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
    errors.fullName = 'Masukkan nama pelanggan yang valid.';
  }

  if (!isValidIndonesianPhone(input.whatsapp.trim())) {
    errors.whatsapp = 'Masukkan nomor WhatsApp aktif (contoh: 081234567890).';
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

  if (!input.sameDeliveryAddress && input.deliveryAddress.trim().length < 6) {
    errors.deliveryAddress = 'Masukkan lokasi pengantaran di wilayah Malang Kota.';
  }

  if (!input.pickupDate.trim()) {
    errors.pickupDate = 'Pilih tanggal penjemputan.';
  }

  if (!input.pickupTime.trim()) {
    errors.pickupTime = 'Pilih waktu penjemputan.';
  }

  const service = services.find((item) => item.id === input.serviceId);
  if (!service) {
    errors.serviceId = 'Pilih salah satu jenis layanan laundry.';
  }

  if (!input.estimatedWeight.trim()) {
    errors.estimatedWeight = 'Masukkan estimasi berat atau jumlah item laundry.';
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

  const pickupSchedule = `${input.pickupDate.trim()} · ${input.pickupTime.trim()}`;
  const priceLabel = formatServicePrice(service);
  const notesText = input.notes.trim() || '-';

  const lines = [
    `Halo *${config.brandName}*, saya ingin booking laundry antar-jemput:`,
    '',
    `1. Nama Pelanggan: ${input.fullName.trim()}`,
    `2. Nomor WhatsApp: ${input.whatsapp.trim()}`,
    `3. Kecamatan (Malang Kota): ${input.selectedDistrict}`,
    `4. Alamat Penjemputan: ${input.pickupAddress.trim()}`,
    `5. Detail & Patokan: ${input.addressLandmark.trim()}`,
    `6. Lokasi Pengantaran: ${effectiveDeliveryAddress}`,
    `7. Tanggal Pickup: ${input.pickupDate.trim()}`,
    `8. Waktu Pickup: ${input.pickupTime.trim()}`,
    `9. Jenis Layanan: ${service.name} (${priceLabel})`,
    `10. Estimasi Berat / Jumlah: ${input.estimatedWeight.trim()}`,
    `11. Catatan Tambahan: ${notesText}`,
    '',
    `Website: ${config.domain}`,
    'Mohon konfirmasi jadwal penjemputan kurir. Terima kasih!',
  ];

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
    deliveryAddress: effectiveDeliveryAddress,
    pickupSchedule,
    serviceName: service.name,
    priceLabel,
    estimatedWeight: input.estimatedWeight.trim(),
    notes: notesText,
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
