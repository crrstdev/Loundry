export type SupportedLang = 'id' | 'en';

export type PublicRoutePath =
  | '/'
  | '/layanan'
  | '/laundry-kiloan'
  | '/cuci-setrika'
  | '/laundry-bed-cover-sprei'
  | '/harga'
  | '/how-it-works'
  | '/tentang-kami'
  | '/kontak'
  | '/booking'
  | '/faq'
  | '/blog'
  | '/privacy-policy'
  | '/terms-and-conditions'
  | '/cancellation-policy';

export interface RouteSeoEntry {
  path: PublicRoutePath;
  lastmod: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
  id: {
    title: string;
    description: string;
    breadcrumb: string;
    noscriptHeading: string;
    noscriptSummary: string;
  };
  en: {
    title: string;
    description: string;
    breadcrumb: string;
    noscriptHeading: string;
    noscriptSummary: string;
  };
}

export const CANONICAL_DOMAIN = 'pickupmelaundry.my.id';
export const CANONICAL_ORIGIN = `https://${CANONICAL_DOMAIN}`;
export const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/hero_folded_laundry_1797590617631.jpg';
export const DEFAULT_OG_IMAGE_ALT =
  'Tumpukan pakaian bersih, rapi, dan wangi hasil layanan laundry antar jemput PickupMe Laundry di Malang Kota';

export const BUSINESS_IDENTITY = {
  brandName: 'PickupMe Laundry',
  alternateNames: ['Pickup Me Laundry', 'PickupMe Laundry Malang', 'PickupMe Malang'],
  whatsappDigits: '6281299961712',
  whatsappDisplay: '0812-9996-1712',
  whatsappE164: '+6281299961712',
  instagramHandle: '@pickupmelaundry.mlg',
  instagramUrl: 'https://www.instagram.com/pickupmelaundry.mlg/',
  serviceAreaName: 'Malang Kota',
  serviceAreaCountryLabel: 'Malang Kota, Indonesia',
  serviceRegion: 'Jawa Timur',
  countryCode: 'ID',
  districts: ['Klojen', 'Blimbing', 'Lowokwaru', 'Sukun', 'Kedungkandang'] as const,
  priceRange: 'Rp 8.000 - Rp 37.000',
  /**
   * Optional Google Business Profile URL. Leave blank until owner creates and verifies
   * the official profile in Google Business Profile Manager (do NOT fabricate URLs).
   */
  googleBusinessProfileUrl: '',
  /**
   * Optional official walk-in outlet address. Leave blank for service-area business mode
   * so private/home addresses are never published as a public storefront.
   */
  officialOutletStreetAddress: '',
} as const;

export const REDIRECT_ROUTES: Record<string, PublicRoutePath> = {
  '/services': '/layanan',
  '/pricing': '/harga',
  '/about': '/tentang-kami',
  '/about-us': '/tentang-kami',
  '/contact': '/kontak',
  '/terms-conditions': '/terms-and-conditions',
};

export const PRIVATE_NOINDEX_PREFIXES = [
  '/courier',
  '/admin',
  '/verify-checklist',
  '/api',
] as const;

export const BOOKING_PARAM_NOINDEX_KEYS = [
  'orderId',
  'code',
  'token',
  'ref',
  'tx',
  'transaction',
  'invoice',
] as const;

export const PUBLIC_ROUTES: readonly RouteSeoEntry[] = [
  {
    path: '/',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '1.0',
    id: {
      title: 'Laundry Malang | Jasa Cuci dan Setrika Antar Jemput',
      description:
        'Butuh laundry di Malang? PickupMe Laundry melayani laundry kiloan, cuci setrika, bed cover, dan sprei dengan layanan antar jemput di area Malang Kota.',
      breadcrumb: 'Beranda',
      noscriptHeading: 'Jasa Laundry Praktis dengan Layanan Antar Jemput di Malang Kota',
      noscriptSummary:
        'PickupMe Laundry menyediakan jasa laundry di Malang Kota (Klojen, Blimbing, Lowokwaru, Sukun, Kedungkandang). Tersedia Laundry Kiloan Rp8.000/kg, Cuci dan Setrika Rp11.000/kg, Setrika Saja Rp8.000/kg, Bed Cover Rp37.000/item, dan Sprei Rp25.000/item. Biaya Pickup & Delivery PP Rp10.000 dan biaya layanan Rp2.500. Hubungi WhatsApp 0812-9996-1712.',
    },
    en: {
      title: 'Laundry Malang | Pickup & Delivery Wash and Iron Service',
      description:
        'Need laundry in Malang? PickupMe Laundry offers laundry by weight, wash and iron, bed covers, and bedsheets with doorstep pickup & delivery in Malang City.',
      breadcrumb: 'Home',
      noscriptHeading: 'Convenient Doorstep Laundry Pickup & Delivery in Malang City',
      noscriptSummary:
        'PickupMe Laundry serves Malang City only (Klojen, Blimbing, Lowokwaru, Sukun, Kedungkandang). Book via WhatsApp 0812-9996-1712.',
    },
  },
  {
    path: '/layanan',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Layanan Laundry Malang | Cuci, Setrika dan Laundry Kiloan',
      description:
        'Pilihan lengkap jasa laundry di Malang Kota: laundry kiloan Rp8.000/kg, cuci dan setrika Rp11.000/kg, setrika saja Rp8.000/kg, sprei Rp25.000, dan bed cover Rp37.000.',
      breadcrumb: 'Layanan',
      noscriptHeading: 'Layanan Laundry Malang Kota – Cuci, Setrika, dan Laundry Kiloan',
      noscriptSummary:
        'Katalog resmi layanan PickupMe Laundry di Malang Kota: Laundry Kiloan Rp8.000/kg, Cuci & Setrika Rp11.000/kg, Setrika Saja Rp8.000/kg, Bed Cover Rp37.000/item, dan Sprei Rp25.000/item. Layanan Express dan Satuan berstatus Coming Soon.',
    },
    en: {
      title: 'Laundry Services Malang | Wash, Iron and Laundry by Weight',
      description:
        'Explore PickupMe Laundry services in Malang City: laundry by weight, wash and iron, ironing only, bed covers, and bedsheets with doorstep pickup & delivery.',
      breadcrumb: 'Services',
      noscriptHeading: 'Doorstep Laundry Services in Malang City',
      noscriptSummary:
        'Available PickupMe Laundry services in Malang City: Laundry by Weight, Wash and Iron, Ironing Only, Bed Cover, and Bedsheets.',
    },
  },
  {
    path: '/laundry-kiloan',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Laundry Kiloan Malang Mulai Rp8.000/Kg',
      description:
        'Layanan laundry kiloan Malang Kota mulai Rp8.000/kg dengan pencucian terpisah, timbangan transparan, dan antar jemput PP Rp10.000 di area Malang Kota.',
      breadcrumb: 'Laundry Kiloan',
      noscriptHeading: 'Laundry Kiloan Malang Mulai Rp8.000/Kg',
      noscriptSummary:
        'Layanan laundry kiloan untuk pakaian harian di Malang Kota dengan tarif Rp8.000/kg, belum termasuk biaya pickup & delivery PP Rp10.000 dan biaya layanan Rp2.500 per transaksi. Berat akhir dihitung berdasarkan penimbangan resmi setelah penjemputan.',
    },
    en: {
      title: 'Laundry by Weight Malang From Rp8.000/Kg',
      description:
        'Everyday laundry by weight in Malang City starting at Rp8.000/kg with separated washing, transparent final weighing, and Rp10.000 round-trip pickup & delivery.',
      breadcrumb: 'Laundry by Weight',
      noscriptHeading: 'Laundry by Weight in Malang City From Rp8.000/Kg',
      noscriptSummary:
        'Daily laundry by weight service across Malang City at Rp8.000/kg plus flat Rp10.000 round-trip pickup & delivery and Rp2.500 service fee.',
    },
  },
  {
    path: '/cuci-setrika',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Jasa Cuci Setrika Malang | PickupMe Laundry',
      description:
        'Jasa cuci setrika Malang Kota Rp11.000/kg dan setrika saja Rp8.000/kg dengan antar jemput. Pakaian bersih, rapi, dan siap pakai untuk mahasiswa maupun keluarga.',
      breadcrumb: 'Cuci Setrika',
      noscriptHeading: 'Jasa Cuci Setrika Malang Kota – Bersih, Rapi, Siap Pakai',
      noscriptSummary:
        'Paket Cuci & Setrika PickupMe Laundry Rp11.000/kg dan opsi Setrika Saja Rp8.000/kg dengan antar jemput PP Rp10.000 + biaya layanan Rp2.500 di wilayah Malang Kota.',
    },
    en: {
      title: 'Wash and Iron Service Malang | PickupMe Laundry',
      description:
        'Doorstep wash and iron service in Malang City at Rp11.000/kg plus ironing only at Rp8.000/kg. Fresh, neat, ready-to-wear clothes for students and families.',
      breadcrumb: 'Wash & Iron',
      noscriptHeading: 'Wash & Iron Laundry Service in Malang City',
      noscriptSummary:
        'Wash & Iron Rp11.000/kg and Ironing Only Rp8.000/kg across Malang City with flat Rp10.000 round-trip pickup & delivery and Rp2.500 service fee.',
    },
  },
  {
    path: '/laundry-bed-cover-sprei',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Laundry Bed Cover dan Sprei Malang',
      description:
        'Jasa laundry bed cover Rp37.000/item dan sprei Rp25.000/item di Malang Kota dengan antar jemput. Pencucian terpisah, bilas bersih, dan kering menyeluruh.',
      breadcrumb: 'Bed Cover & Sprei',
      noscriptHeading: 'Laundry Bed Cover dan Sprei di Malang Kota',
      noscriptSummary:
        'Tarif cuci Bed Cover Rp37.000/item dan Sprei Rp25.000/item di Malang Kota, belum termasuk biaya pickup & delivery PP Rp10.000 dan biaya layanan Rp2.500 per transaksi.',
    },
    en: {
      title: 'Bed Cover and Bedsheet Laundry Malang',
      description:
        'Bed cover laundry Rp37.000/item and bedsheet laundry Rp25.000/item in Malang City with doorstep pickup & delivery and thorough drying.',
      breadcrumb: 'Bed Cover & Bedsheets',
      noscriptHeading: 'Bed Cover & Bedsheet Laundry in Malang City',
      noscriptSummary:
        'Professional care for Bed Covers (Rp37.000/item) and Bedsheets (Rp25.000/item) across Malang City with flat Rp10.000 round-trip pickup & delivery.',
    },
  },
  {
    path: '/harga',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Daftar Harga Laundry Malang | Harga Laundry PickupMe',
      description:
        'Cek daftar harga laundry Malang transparan: Laundry Kiloan Rp8.000/kg, Cuci Setrika Rp11.000/kg, Setrika Saja Rp8.000/kg, Sprei Rp25.000, Bed Cover Rp37.000.',
      breadcrumb: 'Harga',
      noscriptHeading: 'Daftar Harga Laundry Malang Kota Transparan',
      noscriptSummary:
        'Harga resmi PickupMe Laundry Malang Kota: Laundry Kiloan Rp8.000/kg, Cuci & Setrika Rp11.000/kg, Setrika Saja Rp8.000/kg, Sprei Rp25.000/item, Bed Cover Rp37.000/item. Biaya Pickup & Delivery PP Rp10.000 dan Biaya Layanan Rp2.500/transaksi. Express & Satuan: Coming Soon.',
    },
    en: {
      title: 'Laundry Price List Malang | PickupMe Laundry Rates',
      description:
        'View transparent Malang City laundry prices: Laundry by Weight Rp8.000/kg, Wash & Iron Rp11.000/kg, Ironing Only Rp8.000/kg, Bedsheets Rp25.000, Bed Cover Rp37.000.',
      breadcrumb: 'Pricing',
      noscriptHeading: 'Transparent Laundry Price List in Malang City',
      noscriptSummary:
        'Official PickupMe Laundry rates in Malang City with flat Rp10.000 round-trip pickup & delivery and Rp2.500 service fee per transaction.',
    },
  },
  {
    path: '/how-it-works',
    lastmod: '2026-12-25',
    changefreq: 'monthly',
    priority: '0.8',
    id: {
      title: 'Cara Pesan Laundry Antar Jemput | PickupMe Laundry Malang',
      description:
        'Panduan 3 langkah pesan laundry antar jemput PickupMe Laundry di Malang Kota: jadwalkan penjemputan, pencucian terpisah, dan pengantaran ke depan pintu.',
      breadcrumb: 'Cara Kerja',
      noscriptHeading: 'Cara Pesan Laundry Antar Jemput di Malang Kota',
      noscriptSummary:
        'Tiga langkah sederhana memesan PickupMe Laundry di Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang: pesan jadwal pickup, kami cuci terpisah dengan rapi, lalu antar kembali ke alamat Anda.',
    },
    en: {
      title: 'How Laundry Pickup Works | PickupMe Laundry Malang City',
      description:
        'Learn how PickupMe Laundry works in 3 simple steps across Malang City: schedule doorstep pickup, separated hygienic washing, and fresh delivery.',
      breadcrumb: 'How It Works',
      noscriptHeading: 'How PickupMe Laundry Works in Malang City',
      noscriptSummary:
        'Three easy steps for doorstep laundry pickup and delivery in Klojen, Blimbing, Lowokwaru, Sukun, and Kedungkandang.',
    },
  },
  {
    path: '/tentang-kami',
    lastmod: '2026-12-25',
    changefreq: 'monthly',
    priority: '0.8',
    id: {
      title: 'Tentang Jasa Laundry PickupMe di Malang Kota',
      description:
        'Kenali cerita, misi, dan standar layanan PickupMe Laundry dalam menghadirkan jasa laundry antar jemput yang rapi dan transparan di area Malang Kota.',
      breadcrumb: 'Tentang Kami',
      noscriptHeading: 'Tentang Jasa Laundry PickupMe di Malang Kota',
      noscriptSummary:
        'PickupMe Laundry hadir untuk memudahkan mahasiswa, pekerja, dan keluarga di Malang Kota melalui pencucian terpisah, harga transparan, dan antar jemput terjadwal.',
    },
    en: {
      title: 'About PickupMe Laundry Service in Malang City',
      description:
        'Discover the story, mission, and service standards behind PickupMe Laundry in providing reliable doorstep laundry care across Malang City.',
      breadcrumb: 'About Us',
      noscriptHeading: 'About PickupMe Laundry in Malang City',
      noscriptSummary:
        'PickupMe Laundry helps students, professionals, and families in Malang City with separated washing, transparent rates, and scheduled pickup & delivery.',
    },
  },
  {
    path: '/kontak',
    lastmod: '2026-12-25',
    changefreq: 'monthly',
    priority: '0.8',
    id: {
      title: 'Kontak dan Pemesanan Laundry Malang | PickupMe',
      description:
        'Hubungi PickupMe Laundry melalui WhatsApp 0812-9996-1712 atau Instagram @pickupmelaundry.mlg untuk pemesanan laundry antar jemput di area Malang Kota.',
      breadcrumb: 'Kontak',
      noscriptHeading: 'Kontak dan Pemesanan Laundry Malang Kota – PickupMe',
      noscriptSummary:
        'WhatsApp resmi: 0812-9996-1712. Instagram: @pickupmelaundry.mlg. Wilayah layanan: Malang Kota, Jawa Timur (Klojen, Blimbing, Lowokwaru, Sukun, Kedungkandang).',
    },
    en: {
      title: 'Contact & Book Laundry Malang | PickupMe Laundry',
      description:
        'Contact PickupMe Laundry via WhatsApp 0812-9996-1712 or Instagram @pickupmelaundry.mlg to book doorstep laundry pickup & delivery in Malang City.',
      breadcrumb: 'Contact',
      noscriptHeading: 'Contact & Order PickupMe Laundry Malang City',
      noscriptSummary:
        'Official WhatsApp: 0812-9996-1712. Instagram: @pickupmelaundry.mlg. Service area: Malang City, East Java.',
    },
  },
  {
    path: '/booking',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.9',
    id: {
      title: 'Pesan & Simulasi Biaya Laundry | PickupMe Laundry Malang',
      description:
        'Hitung estimasi biaya laundry dan jadwalkan penjemputan di lima kecamatan Malang Kota. Pesanan terformat otomatis dikirim ke WhatsApp PickupMe Laundry.',
      breadcrumb: 'Pesan Laundry',
      noscriptHeading: 'Pesan & Simulasi Estimasi Biaya PickupMe Laundry',
      noscriptSummary:
        'Pilih layanan laundry, masukkan estimasi berat atau jumlah item, dan jadwalkan penjemputan khusus area Malang Kota melalui WhatsApp 0812-9996-1712.',
    },
    en: {
      title: 'Book & Estimate Laundry Cost | PickupMe Laundry Malang',
      description:
        'Calculate your laundry estimate and schedule doorstep pickup across five Malang City districts with auto-formatted WhatsApp confirmation.',
      breadcrumb: 'Book Laundry',
      noscriptHeading: 'Book & Estimate Cost – PickupMe Laundry',
      noscriptSummary:
        'Select your service, estimate weight or item count, and schedule pickup across Malang City via WhatsApp 0812-9996-1712.',
    },
  },
  {
    path: '/faq',
    lastmod: '2026-12-25',
    changefreq: 'monthly',
    priority: '0.7',
    id: {
      title: 'FAQ PickupMe Laundry | Tanya Jawab Laundry Malang Kota',
      description:
        'Jawaban lengkap seputar cara pesan, biaya antar jemput, area layanan Malang Kota, pencucian terpisah, dan pembayaran di PickupMe Laundry.',
      breadcrumb: 'FAQ',
      noscriptHeading: 'Pertanyaan Umum (FAQ) PickupMe Laundry',
      noscriptSummary:
        'Temukan jawaban tentang pemesanan laundry antar jemput, tarif Rp10.000 PP, cakupan lima kecamatan Malang Kota, dan metode pembayaran.',
    },
    en: {
      title: 'FAQ – PickupMe Laundry | Malang City Pickup & Delivery',
      description:
        'Answers on booking, flat pickup & delivery fees, Malang City service coverage, separated washing, and payment options at PickupMe Laundry.',
      breadcrumb: 'FAQ',
      noscriptHeading: 'Frequently Asked Questions – PickupMe Laundry',
      noscriptSummary:
        'Find quick answers about doorstep pickup & delivery booking, fees, Malang City districts, and payment methods.',
    },
  },
  {
    path: '/blog',
    lastmod: '2026-12-25',
    changefreq: 'weekly',
    priority: '0.8',
    id: {
      title: 'Blog & Tips Perawatan Pakaian | PickupMe Laundry Malang',
      description:
        'Kumpulan artikel dan panduan praktis seputar memilih laundry di Malang, menghitung biaya laundry, merawat pakaian mahasiswa, mencuci bed cover, dan tips pakaian awet.',
      breadcrumb: 'Blog',
      noscriptHeading: 'Blog & Panduan Perawatan Pakaian – PickupMe Laundry',
      noscriptSummary:
        'Artikel edukatif tentang tips memilih jasa laundry di Malang Kota, perbedaan laundry kiloan dan cuci setrika, cara menghitung biaya laundry, perawatan pakaian mahasiswa, sprei, dan bed cover.',
    },
    en: {
      title: 'Blog & Garment Care Tips | PickupMe Laundry Malang City',
      description:
        'Practical guides on choosing a laundry service in Malang, calculating laundry costs, student garment care, washing bed covers, and keeping clothes fresh.',
      breadcrumb: 'Blog',
      noscriptHeading: 'Blog & Garment Care Guides – PickupMe Laundry',
      noscriptSummary:
        'Helpful articles on laundry care, choosing laundry services in Malang City, calculating costs, student routines, and bed cover care.',
    },
  },
  {
    path: '/privacy-policy',
    lastmod: '2026-12-23',
    changefreq: 'yearly',
    priority: '0.3',
    id: {
      title: 'Kebijakan Privasi | PickupMe Laundry Malang Kota',
      description:
        'Kebijakan privasi mengenai pengelolaan data pemesanan dan kontak pelanggan pada layanan antar jemput PickupMe Laundry di Malang Kota.',
      breadcrumb: 'Kebijakan Privasi',
      noscriptHeading: 'Kebijakan Privasi PickupMe Laundry',
      noscriptSummary:
        'Informasi bagaimana PickupMe Laundry mengumpulkan, menjaga, dan menggunakan data pemesanan hanya untuk keperluan operasional antar jemput di Malang Kota.',
    },
    en: {
      title: 'Privacy Policy | PickupMe Laundry Malang City',
      description:
        'Privacy policy detailing how PickupMe Laundry collects and protects customer booking information in Malang City.',
      breadcrumb: 'Privacy Policy',
      noscriptHeading: 'PickupMe Laundry Privacy Policy',
      noscriptSummary:
        'Information on how PickupMe Laundry handles booking and contact details solely for pickup and delivery operations.',
    },
  },
  {
    path: '/terms-and-conditions',
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.5',
    id: {
      title: 'Syarat & Ketentuan Layanan | PickupMe Laundry Malang Kota',
      description:
        'Syarat dan ketentuan layanan penjemputan, pengecekan jumlah pakaian, pakaian berisiko luntur, checklist kurir, dan prosedur klaim PickupMe Laundry.',
      breadcrumb: 'Syarat & Ketentuan',
      noscriptHeading: 'Syarat & Ketentuan Layanan PickupMe Laundry',
      noscriptSummary:
        'Ketentuan resmi serah terima pakaian, pemisahan pakaian berisiko luntur, pencatatan checklist, dan prosedur pengajuan klaim di PickupMe Laundry.',
    },
    en: {
      title: 'Terms & Conditions | PickupMe Laundry Malang City',
      description:
        'Service terms covering garment handover checklists, color-bleeding disclosures, item counting, and claim procedures at PickupMe Laundry.',
      breadcrumb: 'Terms & Conditions',
      noscriptHeading: 'PickupMe Laundry Terms & Conditions',
      noscriptSummary:
        'Official terms for garment pickup, color-bleeding risk separation, handover checklists, and objective claim reviews.',
    },
  },
  {
    path: '/cancellation-policy',
    lastmod: '2026-12-23',
    changefreq: 'monthly',
    priority: '0.4',
    id: {
      title: 'Kebijakan Pembatalan & Jadwal Ulang | PickupMe Laundry',
      description:
        'Ketentuan perubahan jadwal penjemputan dan pembatalan pesanan layanan laundry antar jemput PickupMe Laundry di wilayah Malang Kota.',
      breadcrumb: 'Kebijakan Pembatalan',
      noscriptHeading: 'Kebijakan Pembatalan & Jadwal Ulang PickupMe Laundry',
      noscriptSummary:
        'Panduan pembatalan pesanan sebelum kurir berangkat dan pengajuan perubahan jadwal pickup melalui WhatsApp resmi PickupMe Laundry.',
    },
    en: {
      title: 'Cancellation Policy | PickupMe Laundry Malang City',
      description:
        'Guidelines for rescheduling or canceling doorstep laundry pickup orders with PickupMe Laundry in Malang City.',
      breadcrumb: 'Cancellation Policy',
      noscriptHeading: 'PickupMe Laundry Cancellation & Rescheduling Policy',
      noscriptSummary:
        'Terms for free cancellation prior to courier dispatch and rescheduling pickups via official WhatsApp.',
    },
  },
];

export const NOT_FOUND_SEO = {
  id: {
    title: 'Halaman Tidak Ditemukan (404) | PickupMe Laundry',
    description:
      'Halaman yang Anda cari tidak tersedia atau telah dipindahkan. Kembali ke beranda PickupMe Laundry Malang Kota untuk melihat layanan dan harga.',
  },
  en: {
    title: 'Page Not Found (404) | PickupMe Laundry',
    description:
      'The page you requested could not be found or has moved. Return to the PickupMe Laundry Malang City homepage to browse services and pricing.',
  },
} as const;

export function findPublicRouteSeo(pathname: string): RouteSeoEntry | undefined {
  const cleaned = normalizeCleanPath(pathname);
  return PUBLIC_ROUTES.find((entry) => entry.path === cleaned);
}

export function normalizeCleanPath(pathname: string): string {
  const withoutQuery = pathname.split('?')[0].split('#')[0];
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

export function isPrivateNoindexPath(pathname: string): boolean {
  const cleaned = normalizeCleanPath(pathname).toLowerCase();
  return PRIVATE_NOINDEX_PREFIXES.some(
    (prefix) => cleaned === prefix || cleaned.startsWith(`${prefix}/`)
  );
}

export function hasNoindexBookingParams(pathname: string, search: string): boolean {
  const cleaned = normalizeCleanPath(pathname).toLowerCase();
  if (cleaned !== '/booking' || !search) return false;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return BOOKING_PARAM_NOINDEX_KEYS.some((key) => {
    const val = params.get(key);
    return typeof val === 'string' && val.trim().length > 0;
  });
}

export function buildCanonicalUrl(path: string, lang: SupportedLang = 'id'): string {
  const cleaned = normalizeCleanPath(path);
  const base = `${CANONICAL_ORIGIN}${cleaned === '/' ? '/' : cleaned}`;
  return lang === 'en' ? `${base}?lang=en` : base;
}

export function buildHreflangAlternates(path: string): Array<{ hreflang: string; href: string }> {
  const idUrl = buildCanonicalUrl(path, 'id');
  const enUrl = buildCanonicalUrl(path, 'en');
  return [
    { hreflang: 'id', href: idUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'x-default', href: idUrl },
  ];
}
