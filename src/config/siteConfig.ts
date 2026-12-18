export type ServiceIconKey =
  | 'wash-fold'
  | 'ironing'
  | 'dry-cleaning'
  | 'express'
  | 'bedding'
  | 'special-care';

export interface LaundryServiceConfig {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  icon: ServiceIconKey;
  /** Set a numeric IDR value when pricing is finalized; null renders "Hubungi Kami" */
  pricePerUnit: number | null;
  unitLabel: 'kg' | 'item';
  turnaroundEstimate: string;
  requirements: string[];
}

export interface DemoTestimonial {
  id: string;
  customerName: string;
  district: string;
  serviceUsed: string;
  rating: number;
  comment: string;
  initials: string;
  isDemo: true;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  footerTagline: string;
  serviceAreaLabel: string;
  heroBadgeText: string;
  whatsapp: {
    /** Official WhatsApp number in international format without + or spaces (e.g. "6281234567890") */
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
    /** Leave empty until official outlet address is available */
    officialAddress: string;
    /** Paste Google Maps Embed URL once official outlet address is available */
    googleMapsEmbedUrl: string;
    googleMapsSearchUrl: string;
    cityLabel: string;
  };
  promo: {
    enabled: boolean;
    discountPercent: number;
    headline: string;
    shortNumber: string;
    shortSubtext: string;
    description: string;
    ctaLabel: string;
    code: string;
  };
  services: LaundryServiceConfig[];
  demoTestimonials: DemoTestimonial[];
}

export const siteConfig: SiteConfig = {
  brandName: 'PickupMe Laundry',
  tagline: 'Laundry Made Easy, Delivered to You.',
  footerTagline: 'PickupMe Laundry — Making Laundry Easier Every Day.',
  serviceAreaLabel: 'Malang Kota, Jawa Timur',
  heroBadgeText: 'Serving Malang City Only',
  whatsapp: {
    number: '6281234567890',
    display: '+62 812-3456-7890',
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
    officialAddress: '',
    googleMapsEmbedUrl: '',
    googleMapsSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Kota+Malang,+Jawa+Timur',
    cityLabel: 'Malang Kota, Jawa Timur',
  },
  promo: {
    enabled: true,
    discountPercent: 10,
    headline: 'Get 10% OFF Your First Order',
    shortNumber: '10%',
    shortSubtext: 'Off Your First Order',
    description: 'Enjoy your first laundry experience with PickupMe Laundry.',
    ctaLabel: 'Claim Your Discount',
    code: 'FIRST10',
  },
  services: [
    {
      id: 'wash-and-fold',
      name: 'Wash & Fold',
      shortDescription: 'Cuci pakaian harian, pengeringan higienis, dan lipat pakaian dengan rapi.',
      fullDescription:
        'Layanan cuci komplit untuk pakaian harian Anda di Malang Kota. Pakaian dicuci terpisah per pelanggan, dikeringkan optimal, dan dilipat rapi siap masuk lemari.',
      highlights: ['Cuci pakaian harian', 'Pengeringan higienis', 'Lipat pakaian dengan rapi'],
      icon: 'wash-fold',
      pricePerUnit: null,
      unitLabel: 'kg',
      turnaroundEstimate: '2 – 3 hari kerja',
      requirements: [
        'Minimal order dan konfirmasi berat final dilakukan saat penjemputan.',
        'Pisahkan pakaian yang berpotensi luntur pada catatan booking.',
      ],
    },
    {
      id: 'ironing-service',
      name: 'Ironing Service',
      shortDescription: 'Setrika pakaian rapi dengan suhu terkontrol agar pakaian langsung siap digunakan.',
      fullDescription:
        'Layanan setrika uap dan lipat atau gantung untuk kemeja kerja, seragam, hingga pakaian harian agar bebas kusut dan nyaman dikenakan.',
      highlights: ['Setrika pakaian uap', 'Pakaian siap digunakan', 'Lipat atau gantung rapi'],
      icon: 'ironing',
      pricePerUnit: null,
      unitLabel: 'kg',
      turnaroundEstimate: '1 – 2 hari kerja',
      requirements: [
        'Pakaian diterima dalam kondisi bersih dan kering.',
        'Cantumkan preferensi lipat atau hanger pada catatan tambahan.',
      ],
    },
    {
      id: 'dry-cleaning',
      name: 'Dry Cleaning',
      shortDescription: 'Perawatan pakaian khusus dan penanganan bahan sensitif secara aman.',
      fullDescription:
        'Penanganan khusus untuk jas, blazer, kebaya, gaun, dan bahan halus yang tidak cocok dicuci dengan metode air biasa.',
      highlights: ['Perawatan pakaian khusus', 'Penanganan bahan tertentu', 'Kemasan pelindung rapi'],
      icon: 'dry-cleaning',
      pricePerUnit: null,
      unitLabel: 'item',
      turnaroundEstimate: '3 – 4 hari kerja',
      requirements: [
        'Periksa saku sebelum penjemputan oleh kurir.',
        'Noda khusus akan dievaluasi tim operasional terlebih dahulu.',
      ],
    },
    {
      id: 'express-laundry',
      name: 'Express Laundry',
      shortDescription: 'Layanan laundry prioritas dengan estimasi penyelesaian lebih cepat.',
      fullDescription:
        'Solusi cepat saat Anda membutuhkan pakaian bersih dalam waktu singkat. Proses prioritas dari penjemputan hingga pengantaran kembali di wilayah Malang Kota.',
      highlights: ['Layanan laundry prioritas', 'Estimasi waktu sesuai ketersediaan', 'Antar-jemput cepat'],
      icon: 'express',
      pricePerUnit: null,
      unitLabel: 'kg',
      turnaroundEstimate: 'Estimasi sesuai ketersediaan slot harian',
      requirements: [
        'Ketersediaan kuota express dikonfirmasi melalui WhatsApp sebelum kurir berangkat.',
        'Berlaku untuk pakaian harian non-perawatan khusus.',
      ],
    },
    {
      id: 'bedding-linen',
      name: 'Bedding & Linen',
      shortDescription: 'Cuci bersih menyeluruh untuk sprei, selimut, dan bed cover Anda.',
      fullDescription:
        'Pencucian kapasitas besar untuk perlengkapan tidur agar kembali segar, bersih dari debu, dan nyaman untuk keluarga.',
      highlights: ['Cuci sprei & sarung bantal', 'Selimut lembut & segar', 'Bed cover bersih menyeluruh'],
      icon: 'bedding',
      pricePerUnit: null,
      unitLabel: 'item',
      turnaroundEstimate: '2 – 3 hari kerja',
      requirements: [
        'Sebutkan jumlah atau ukuran (Single/Queen/King) di formulir booking.',
        'Bed cover berbahan sutra atau wol akan diarahkan ke penanganan khusus.',
      ],
    },
    {
      id: 'special-garment-care',
      name: 'Special Garment Care',
      shortDescription: 'Perawatan pakaian khusus untuk bahan sensitif, batik tulis, dan koleksi berharga.',
      fullDescription:
        'Pembersihan mendetail untuk busana bernilai tinggi, kain tradisional, pakaian anak sensitif, dan material yang memerlukan deterjen lembut khusus.',
      highlights: ['Perawatan pakaian khusus', 'Deterjen lembut ramah serat', 'Inspeksi kualitas bertahap'],
      icon: 'special-care',
      pricePerUnit: null,
      unitLabel: 'item',
      turnaroundEstimate: '3 – 5 hari kerja',
      requirements: [
        'Informasikan label perawatan atau bahan pakaian di catatan booking.',
        'Tim akan mengonfirmasi metode pencucian terbaik sebelum diproses.',
      ],
    },
  ],
  demoTestimonials: [
    {
      id: 'demo-1',
      customerName: 'Nadia Putri (Demo)',
      district: 'Lowokwaru, Malang Kota',
      serviceUsed: 'Wash & Fold',
      rating: 5,
      comment:
        'Penjemputan tepat waktu di area Soekarno-Hatta, hasil lipatannya rapi banget dan wangi lembut tanpa menyengat.',
      initials: 'NP',
      isDemo: true,
    },
    {
      id: 'demo-2',
      customerName: 'Rizky Pratama (Demo)',
      district: 'Klojen, Malang Kota',
      serviceUsed: 'Express Laundry',
      rating: 5,
      comment:
        'Sangat membantu saat jadwal kerja padat. Cukup jadwalkan lewat WhatsApp, kurir langsung jemput dan antar sesuai estimasi.',
      initials: 'RP',
      isDemo: true,
    },
    {
      id: 'demo-3',
      customerName: 'Dewi Kartika (Demo)',
      district: 'Blimbing, Malang Kota',
      serviceUsed: 'Bedding & Linen',
      rating: 5,
      comment:
        'Bed cover dan selimut keluarga dicuci bersih dan dikemas rapi. Praktis tidak perlu bawa barang besar keluar rumah.',
      initials: 'DK',
      isDemo: true,
    },
  ],
};
