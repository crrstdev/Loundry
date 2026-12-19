export type ServiceIconKey =
  | 'kiloan'
  | 'express'
  | 'cuci-setrika'
  | 'setrika-saja'
  | 'bed-cover';

export interface LaundryServiceConfig {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  highlights: string[];
  icon: ServiceIconKey;
  /** Configurable price in IDR per unit (kg or item) */
  pricePerUnit: number;
  unitLabel: 'kg' | 'item';
  minUnits: number;
  maxUnits: number;
  defaultUnits: number;
  turnaroundEstimate: string;
  expressSurcharge?: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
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
    days: string;
    hours: string;
    pickupSlots: string[];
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
  faqs: FaqItem[];
}

function readEnvWhatsApp(): string {
  try {
    const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
    const envNumber = meta.env?.VITE_WHATSAPP_NUMBER?.replace(/[^0-9]/g, '');
    if (envNumber && envNumber.length >= 8) {
      return envNumber;
    }
  } catch {
    // Fallback when imported inside Node unit tests without Vite env
  }
  return '6281234567890';
}

function formatDisplayPhone(digits: string): string {
  if (digits.startsWith('62') && digits.length >= 11) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${digits}`;
}

const configuredWhatsAppNumber = readEnvWhatsApp();

export const siteConfig: SiteConfig = {
  brandName: 'PickupMe Laundry',
  domain: 'pickupmelaundry.my.id',
  tagline: 'Less Laundry. More Living.',
  serviceAreaLabel: 'Malang Kota, Jawa Timur',
  whatsapp: {
    number: configuredWhatsAppNumber,
    display: formatDisplayPhone(configuredWhatsAppNumber),
  },
  operatingHours: {
    days: 'Senin – Minggu',
    hours: '07.00 – 20.00 WIB',
    pickupSlots: [
      'Pagi (08.00 – 11.00 WIB)',
      'Siang (12.00 – 15.00 WIB)',
      'Sore (16.00 – 19.00 WIB)',
    ],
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
    disclaimer: 'Final price will be confirmed after laundry weighing.',
  },
  services: [
    {
      id: 'laundry-kiloan',
      name: 'Laundry Kiloan',
      shortTag: 'Everyday clean',
      description:
        'Cocok untuk pakaian harian mahasiswa, pekerja, maupun keluarga. Dicuci terpisah per pelanggan, dikeringkan higienis, dan dilipat rapi siap masuk lemari.',
      highlights: ['Pemisahan pakaian per pelanggan', 'Deterjen lembut ramah serat', 'Lipat rapi & wangi segar'],
      icon: 'kiloan',
      pricePerUnit: 7000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 5,
      turnaroundEstimate: '2 – 3 hari kerja',
    },
    {
      id: 'laundry-express',
      name: 'Laundry Express',
      shortTag: 'Priority turnaround',
      description:
        'Butuh pakaian bersih dalam waktu singkat? Layanan prioritas kami mengerjakan pesanan Anda lebih cepat sesuai ketersediaan slot harian.',
      highlights: ['Antrean prioritas', 'Cuci, kering & setrika rapi', 'Update status via WhatsApp'],
      icon: 'express',
      pricePerUnit: 14000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 15,
      defaultUnits: 4,
      turnaroundEstimate: '6 – 12 jam (sesuai ketersediaan slot)',
      expressSurcharge: 0,
    },
    {
      id: 'cuci-dan-setrika',
      name: 'Cuci dan Setrika',
      shortTag: 'Ready to wear',
      description:
        'Paket komplit dari pencucian, pengeringan, setrika uap rapi, hingga pengemasan siap pakai agar kamu tinggal mengambil dan langsung memakai.',
      highlights: ['Setrika uap suhu terkontrol', 'Bebas kusut & rapi', 'Pilihan lipat atau gantung'],
      icon: 'cuci-setrika',
      pricePerUnit: 9000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 6,
      turnaroundEstimate: '2 – 3 hari kerja',
    },
    {
      id: 'setrika-saja',
      name: 'Setrika Saja',
      shortTag: 'Crisp finish',
      description:
        'Sudah mencuci di rumah tapi malas menyetrika? Serahkan pakaian bersih dan kering Anda untuk hasil setrika uap rapi tanpa bikin lelah.',
      highlights: ['Khusus pakaian bersih & kering', 'Setrika uap aman untuk kain', 'Siap simpan atau dipakai'],
      icon: 'setrika-saja',
      pricePerUnit: 6000,
      unitLabel: 'kg',
      minUnits: 2,
      maxUnits: 20,
      defaultUnits: 5,
      turnaroundEstimate: '1 – 2 hari kerja',
    },
    {
      id: 'bed-cover-sprei',
      name: 'Bed Cover & Sprei',
      shortTag: 'Deep fresh linen',
      description:
        'Pencucian kapasitas besar khusus bed cover, sprei, selimut, dan sarung bantal agar kembali empuk, bersih dari debu, dan segar di kamar.',
      highlights: ['Mesin kapasitas besar', 'Bilas bersih bebas residu', 'Kemasan rapi tertutup'],
      icon: 'bed-cover',
      pricePerUnit: 25000,
      unitLabel: 'item',
      minUnits: 1,
      maxUnits: 10,
      defaultUnits: 2,
      turnaroundEstimate: '2 – 3 hari kerja',
    },
  ],
  faqs: [
    {
      id: 'faq-booking',
      question: 'Bagaimana cara booking laundry?',
      answer:
        'Cukup isi formulir Booking di halaman ini dengan nama, nomor WhatsApp, alamat di Malang Kota, jadwal pickup, serta jenis layanan. Setelah dikirim, pesan terformat otomatis akan langsung terbuka di WhatsApp PickupMe Laundry untuk konfirmasi kurir.',
    },
    {
      id: 'faq-pickup',
      question: 'Apakah tersedia layanan pickup?',
      answer:
        'Ya! Kami menyediakan layanan pickup & delivery langsung ke depan pintu rumah, kos, apartemen, atau kantor Anda sesuai jadwal pagi, siang, atau sore yang Anda pilih.',
    },
    {
      id: 'faq-area',
      question: 'Apakah melayani seluruh wilayah Malang?',
      answer:
        'Saat ini PickupMe Laundry khusus melayani wilayah administratif Malang Kota saja (Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang). Kami belum melayani otomatis untuk area di luar Malang Kota seperti Kota Batu atau Kabupaten Malang.',
    },
    {
      id: 'faq-duration',
      question: 'Berapa lama proses laundry?',
      answer:
        'Setrika Saja membutuhkan 1–2 hari kerja, Laundry Kiloan / Cuci & Setrika / Bed Cover & Sprei membutuhkan 2–3 hari kerja, sedangkan Laundry Express bisa selesai dalam 6–12 jam tergantung ketersediaan slot harian.',
    },
    {
      id: 'faq-price',
      question: 'Bagaimana cara mengetahui harga?',
      answer:
        'Gunakan kalkulator estimasi harga di atas untuk menghitung perkiraan biaya sesuai berat atau jumlah item. Total akhir akan dikonfirmasi kembali oleh tim kami setelah penimbangan aktual saat laundry tiba.',
    },
    {
      id: 'faq-separate',
      question: 'Apakah pakaian dipisahkan berdasarkan pelanggan?',
      answer:
        'Tentu saja. Setiap pesanan pelanggan dicuci di mesin secara terpisah dan diberi label pencatatan agar tidak tercampur dengan milik pelanggan lain.',
    },
    {
      id: 'faq-payment',
      question: 'Bagaimana metode pembayaran?',
      answer:
        'Pembayaran dapat dilakukan dengan mudah secara tunai saat pengantaran (COD) maupun transfer bank / QRIS setelah berat final dikonfirmasi oleh admin melalui WhatsApp.',
    },
  ],
};
