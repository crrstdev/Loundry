import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Scale,
  Shirt,
  Sparkles,
  Truck,
  Wind,
} from 'lucide-react';
import { AppRoute } from '../components/Header';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { OptimizedImage } from '../components/OptimizedImage';
import { mediaAssets, type MediaAssetKey } from '../assets/media';
import { additionalFees, laundryPricing } from '../config/pricingConfig';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { formatIdr } from '../utils/pricingCalculator';
import { trackSafeEvent } from '../utils/analytics';

export type DedicatedServiceSlug =
  | 'laundry-kiloan'
  | 'cuci-setrika'
  | 'laundry-bed-cover-sprei';

interface ServiceDetailPageProps {
  serviceSlug: DedicatedServiceSlug;
  onNavigate: (route: AppRoute) => void;
}

interface LocalizedFaqItem {
  q: string;
  a: string;
}

interface LocalizedDetailContent {
  breadcrumb: string;
  eyebrow: string;
  h1: string;
  lead: string;
  priceCards: Array<{
    name: string;
    price: string;
    unit: string;
    note: string;
    bookingServiceId: string;
  }>;
  highlightsTitle: string;
  highlights: Array<{ title: string; desc: string }>;
  calcTitle: string;
  calcFormula: string;
  calcExamples: Array<{ label: string; detail: string; total: string }>;
  calcFootnote: string;
  stepsTitle: string;
  steps: Array<{ step: string; title: string; desc: string }>;
  audienceTitle: string;
  audiences: string[];
  faqTitle: string;
  faqs: LocalizedFaqItem[];
  relatedTitle: string;
  relatedLinks: Array<{ label: string; desc: string; route: AppRoute }>;
  ctaTitle: string;
  ctaSubtitle: string;
  primaryCta: string;
  waCta: string;
  waPrefill: string;
}

const SERVICE_IMAGES: Record<DedicatedServiceSlug, { key: MediaAssetKey; altId: string; altEn: string }> = {
  'laundry-kiloan': {
    key: 'heroFoldedLaundry',
    altId: 'Tumpukan pakaian bersih terlipat rapi layanan laundry kiloan Malang Kota PickupMe Laundry',
    altEn: 'Neatly folded everyday clothes from PickupMe Laundry by weight service in Malang City',
  },
  'cuci-setrika': {
    key: 'hangingGarmentCare',
    altId: 'Kemeja dan pakaian rapi bebas kusut hasil jasa cuci setrika Malang Kota PickupMe Laundry',
    altEn: 'Crisp ironed shirts and garments from PickupMe wash and iron service in Malang City',
  },
  'laundry-bed-cover-sprei': {
    key: 'freshBeddingLinen',
    altId: 'Bed cover dan sprei bersih segar hasil laundry bed cover Malang Kota PickupMe Laundry',
    altEn: 'Freshly washed bed cover and bedsheets from PickupMe Laundry in Malang City',
  },
};

function getServiceContent(slug: DedicatedServiceSlug): {
  id: LocalizedDetailContent;
  en: LocalizedDetailContent;
} {
  const pickupFee = formatIdr(additionalFees.pickupDelivery);
  const serviceFee = formatIdr(additionalFees.serviceFee);
  const combinedFee = formatIdr(additionalFees.pickupDelivery + additionalFees.serviceFee);

  if (slug === 'laundry-kiloan') {
    const rate = formatIdr(laundryPricing.kiloan.price || 8000);
    return {
      id: {
        breadcrumb: 'Laundry Kiloan',
        eyebrow: 'Layanan Harian · Malang Kota',
        h1: 'Laundry Kiloan Malang Mulai Rp8.000/Kg',
        lead: 'Solusi praktis dan transparan untuk pakaian harian, kaos, celana santai, dan handuk di wilayah Malang Kota. Dicuci terpisah per pelanggan, dikeringkan higienis, dilipat rapi, serta dijemput dan diantar langsung ke lokasi Anda.',
        priceCards: [
          {
            name: 'Laundry Kiloan',
            price: rate,
            unit: '/kg',
            note: 'Cuci bersih, kering higienis, lipat rapi (tanpa setrika penuh).',
            bookingServiceId: 'laundry-kiloan',
          },
        ],
        highlightsTitle: 'Keunggulan Laundry Kiloan PickupMe',
        highlights: [
          {
            title: 'Pencucian Terpisah Per Pelanggan',
            desc: 'Setiap pesanan dicuci terpisah sejak penerimaan hingga pengemasan sehingga pakaian lebih higienis dan tidak tertukar.',
          },
          {
            title: 'Timbangan Transparan',
            desc: 'Nominal saat pemesanan adalah estimasi awal. Berat akhir dihitung berdasarkan penimbangan resmi setelah penjemputan.',
          },
          {
            title: 'Antar Jemput Tetap Malang Kota',
            desc: `Biaya pickup & delivery PP tetap ${pickupFee} ditambah biaya layanan ${serviceFee} per transaksi (total ${combinedFee}).`,
          },
        ],
        calcTitle: 'Cara Perhitungan & Ketentuan Berat Akhir',
        calcFormula: `Total = (Berat Aktual Kg × ${rate}) + Pickup & Delivery PP ${pickupFee} + Biaya Layanan ${serviceFee}`,
        calcExamples: [
          { label: 'Contoh 3 kg', detail: `3 × ${rate} (${formatIdr(24000)}) + ${combinedFee}`, total: formatIdr(36500) },
          { label: 'Contoh 5 kg', detail: `5 × ${rate} (${formatIdr(40000)}) + ${combinedFee}`, total: formatIdr(52500) },
          { label: 'Contoh 7 kg', detail: `7 × ${rate} (${formatIdr(56000)}) + ${combinedFee}`, total: formatIdr(68500) },
        ],
        calcFootnote:
          'Catatan: Estimasi berat di formulir pemesanan bersifat perkiraan. Tagihan akhir ditentukan dari berat aktual hasil penimbangan resmi tim PickupMe Laundry setelah penjemputan.',
        stepsTitle: 'Proses Pemesanan Laundry Kiloan',
        steps: [
          { step: '01', title: 'Pesan Jadwal Pickup', desc: 'Isi formulir di halaman Pesan Sekarang atau hubungi WhatsApp 0812-9996-1712 dan pilih jadwal penjemputan.' },
          { step: '02', title: 'Penjemputan & Checklist', desc: 'Kurir menjemput di alamat Malang Kota Anda dan mencatat checklist jumlah pakaian serta catatan khusus.' },
          { step: '03', title: 'Cuci Terpisah & Penimbangan Resmi', desc: 'Pesanan ditimbang resmi, dicuci terpisah, dikeringkan hingga tuntas, lalu dilipat rapi.' },
          { step: '04', title: 'Konfirmasi & Pengantaran', desc: 'Tim mengonfirmasi berat akhir dan mengantar kembali cucian bersih ke depan pintu Anda.' },
        ],
        audienceTitle: 'Cocok untuk Kebutuhan',
        audiences: [
          'Kaos harian, celana rumah, piyama, dan pakaian olahraga',
          'Mahasiswa kos di area Lowokwaru, Klojen, dan Blimbing',
          'Keluarga di Sukun dan Kedungkandang dengan cucian mingguan rutin',
          'Pelanggan yang ingin layanan praktis tanpa perlu repot menjemur sendiri',
        ],
        faqTitle: 'Pertanyaan Umum Laundry Kiloan',
        faqs: [
          {
            q: 'Berapa tarif laundry kiloan di PickupMe Laundry?',
            a: `Tarif Laundry Kiloan adalah ${rate}/kg, belum termasuk biaya pickup & delivery PP ${pickupFee} dan biaya layanan ${serviceFee} per transaksi.`,
          },
          {
            q: 'Apakah berat dihitung saat booking atau setelah dijemput?',
            a: 'Berat saat booking hanya estimasi awal. Biaya akhir selalu mengikuti berat aktual hasil penimbangan resmi setelah cucian tiba di fasilitas proses kami.',
          },
          {
            q: 'Apakah Laundry Kiloan sudah termasuk setrika?',
            a: 'Laundry Kiloan mencakup cuci, kering, dan lipat rapi. Jika membutuhkan pakaian disetrika rapi siap pakai, silakan pilih layanan Cuci & Setrika (Rp11.000/kg).',
          },
          {
            q: 'Wilayah mana saja yang dilayani?',
            a: 'Saat ini kami hanya melayani wilayah administratif Malang Kota: Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang.',
          },
        ],
        relatedTitle: 'Lihat Layanan & Informasi Terkait',
        relatedLinks: [
          { label: 'Cuci Setrika & Setrika Saja', desc: 'Mulai Rp11.000/kg untuk pakaian rapi siap pakai.', route: '/cuci-setrika' },
          { label: 'Bed Cover & Sprei', desc: 'Sprei Rp25.000/item dan Bed Cover Rp37.000/item.', route: '/laundry-bed-cover-sprei' },
          { label: 'Daftar Harga Lengkap', desc: 'Cek semua tarif layanan dan biaya tetap.', route: '/harga' },
          { label: 'Semua Layanan', desc: 'Kembali ke katalog layanan PickupMe Laundry.', route: '/layanan' },
        ],
        ctaTitle: 'Siap Jadwalkan Penjemputan Laundry Kiloan?',
        ctaSubtitle: 'Hitung estimasi biaya Anda dan konfirmasi pickup di Malang Kota langsung via WhatsApp.',
        primaryCta: 'Hitung & Pesan Kiloan',
        waCta: 'Chat WhatsApp 0812-9996-1712',
        waPrefill: 'Halo PickupMe Laundry, saya ingin memesan layanan Laundry Kiloan (Rp8.000/kg) di area Malang Kota.',
      },
      en: {
        breadcrumb: 'Laundry by Weight',
        eyebrow: 'Daily Care · Malang City',
        h1: 'Laundry by Weight in Malang From Rp8.000/Kg',
        lead: 'Practical, transparent daily wash, dry, and fold service across Malang City. Every order is washed separately, hygienically dried, neatly folded, and delivered back to your door.',
        priceCards: [
          {
            name: 'Laundry by Weight',
            price: rate,
            unit: '/kg',
            note: 'Washed separately, dried, and neatly folded (no full ironing).',
            bookingServiceId: 'laundry-kiloan',
          },
        ],
        highlightsTitle: 'Why Choose Laundry by Weight',
        highlights: [
          {
            title: 'Separated Washing per Order',
            desc: 'Your garments are never mixed with other customers’ loads from intake to packaging.',
          },
          {
            title: 'Transparent Final Weighing',
            desc: 'Booking totals are initial estimates; your final invoice is based on official scale weight after collection.',
          },
          {
            title: 'Flat Citywide Delivery Fee',
            desc: `Flat ${pickupFee} round-trip pickup & delivery plus ${serviceFee} service fee (${combinedFee} total) across Malang City.`,
          },
        ],
        calcTitle: 'Pricing Formula & Final Weight Policy',
        calcFormula: `Total = (Actual Kg × ${rate}) + Round-Trip Pickup ${pickupFee} + Service Fee ${serviceFee}`,
        calcExamples: [
          { label: 'Example 3 kg', detail: `3 × ${rate} (${formatIdr(24000)}) + ${combinedFee}`, total: formatIdr(36500) },
          { label: 'Example 5 kg', detail: `5 × ${rate} (${formatIdr(40000)}) + ${combinedFee}`, total: formatIdr(52500) },
          { label: 'Example 7 kg', detail: `7 × ${rate} (${formatIdr(56000)}) + ${combinedFee}`, total: formatIdr(68500) },
        ],
        calcFootnote:
          'Note: Weight entered during booking is an estimate. Final billing reflects the verified scale weight after pickup.',
        stepsTitle: 'How to Order Laundry by Weight',
        steps: [
          { step: '01', title: 'Schedule Pickup', desc: 'Use our Book Now page or WhatsApp 0812-9996-1712 to choose a convenient slot.' },
          { step: '02', title: 'Doorstep Collection & Checklist', desc: 'Our courier collects your bag in Malang City and logs item details on a checklist.' },
          { step: '03', title: 'Separate Wash & Weighing', desc: 'Your order is weighed accurately, washed separately, dried thoroughly, and folded.' },
          { step: '04', title: 'Confirmation & Return', desc: 'We confirm the final weight and deliver fresh laundry right back to your door.' },
        ],
        audienceTitle: 'Best Suited For',
        audiences: [
          'Everyday t-shirts, loungewear, activewear, and towels',
          'Students across Lowokwaru, Klojen, and Blimbing',
          'Families in Sukun and Kedungkandang with weekly loads',
          'Anyone wanting convenient wash-and-fold without home drying',
        ],
        faqTitle: 'Laundry by Weight FAQ',
        faqs: [
          {
            q: 'How much is Laundry by Weight?',
            a: `${rate}/kg, excluding the flat ${pickupFee} round-trip pickup & delivery fee and ${serviceFee} service fee per order.`,
          },
          {
            q: 'Does it include ironing?',
            a: 'Laundry by Weight includes washing, drying, and neat folding. For pressed ready-to-wear outfits, choose Wash & Iron (Rp11.000/kg).',
          },
          {
            q: 'How is the final weight determined?',
            a: 'The booking page shows an estimate. Final billing uses the verified scale weight measured after collection.',
          },
        ],
        relatedTitle: 'Related Services & Pages',
        relatedLinks: [
          { label: 'Wash & Iron / Ironing Only', desc: 'Rp11.000/kg wash & iron, Rp8.000/kg ironing only.', route: '/cuci-setrika' },
          { label: 'Bed Cover & Bedsheets', desc: 'Bedsheets Rp25.000/item and Bed Cover Rp37.000/item.', route: '/laundry-bed-cover-sprei' },
          { label: 'Full Price List', desc: 'Review every official rate and flat fee.', route: '/harga' },
          { label: 'All Services', desc: 'Back to the complete service catalog.', route: '/layanan' },
        ],
        ctaTitle: 'Ready to Schedule Laundry by Weight?',
        ctaSubtitle: 'Estimate your load cost and book doorstep pickup across Malang City.',
        primaryCta: 'Estimate & Book Now',
        waCta: 'WhatsApp 0812-9996-1712',
        waPrefill: 'Hi PickupMe Laundry, I would like to book Laundry by Weight (Rp8.000/kg) in Malang City.',
      },
    };
  }

  if (slug === 'cuci-setrika') {
    const washIronRate = formatIdr(laundryPricing.washIron.price || 11000);
    const ironOnlyRate = formatIdr(laundryPricing.ironing.price || 8000);
    return {
      id: {
        breadcrumb: 'Cuci Setrika',
        eyebrow: 'Siap Pakai · Malang Kota',
        h1: 'Jasa Cuci Setrika Malang | Bersih, Rapi, Siap Pakai',
        lead: 'Layanan Cuci & Setrika Rp11.000/kg serta opsi Setrika Saja Rp8.000/kg untuk Anda yang menginginkan pakaian bebas kusut dan siap langsung disimpan di lemari atau dikenakan ke kampus dan kantor.',
        priceCards: [
          {
            name: 'Cuci & Setrika',
            price: washIronRate,
            unit: '/kg',
            note: 'Cuci terpisah, pengeringan higienis, setrika rapi, dan pengemasan.',
            bookingServiceId: 'cuci-dan-setrika',
          },
          {
            name: 'Setrika Saja',
            price: ironOnlyRate,
            unit: '/kg',
            note: 'Untuk pakaian yang sudah dicuci & kering di rumah dan butuh disetrika rapi.',
            bookingServiceId: 'setrika-saja',
          },
        ],
        highlightsTitle: 'Mengapa Memilih Cuci Setrika di PickupMe?',
        highlights: [
          {
            title: 'Pakaian Rapi & Langsung Siap Pakai',
            desc: 'Cocok untuk kemeja kerja, pakaian kuliah, seragam, dan celana bahan yang membutuhkan tampilan rapi setiap hari.',
          },
          {
            title: 'Tersedia Pilihan Setrika Saja',
            desc: `Sudah mencuci sendiri namun tidak sempat menyetrika? Pilih paket Setrika Saja dengan tarif ${ironOnlyRate}/kg.`,
          },
          {
            title: 'Pencucian Terpisah & Antar Jemput Tetap',
            desc: `Setiap pesanan dicuci terpisah dan dicatat checklist. Biaya antar jemput PP tetap ${pickupFee} + biaya layanan ${serviceFee} per transaksi.`,
          },
        ],
        calcTitle: 'Simulasi Estimasi Biaya Cuci Setrika',
        calcFormula: `Total = (Berat Aktual Kg × Tarif Layanan) + Pickup & Delivery PP ${pickupFee} + Biaya Layanan ${serviceFee}`,
        calcExamples: [
          { label: 'Cuci & Setrika 4 kg', detail: `4 × ${washIronRate} (${formatIdr(44000)}) + ${combinedFee}`, total: formatIdr(56500) },
          { label: 'Cuci & Setrika 6 kg', detail: `6 × ${washIronRate} (${formatIdr(66000)}) + ${combinedFee}`, total: formatIdr(78500) },
          { label: 'Setrika Saja 5 kg', detail: `5 × ${ironOnlyRate} (${formatIdr(40000)}) + ${combinedFee}`, total: formatIdr(52500) },
        ],
        calcFootnote:
          'Berat akhir layanan per kilogram mengikuti hasil penimbangan resmi setelah penjemputan. Sampaikan catatan khusus jika ada bahan sensitif terhadap panas setrika.',
        stepsTitle: 'Proses Layanan Cuci Setrika',
        steps: [
          { step: '01', title: 'Pilih Paket & Jadwal', desc: 'Pilih Cuci & Setrika atau Setrika Saja di halaman Pesan Sekarang atau via WhatsApp.' },
          { step: '02', title: 'Penjemputan & Pencatatan', desc: 'Kurir menjemput di wilayah Malang Kota dan mencatat jumlah item serta info pakaian sensitif.' },
          { step: '03', title: 'Pencucian & Penyetrikaan Rapi', desc: 'Pakaian dicuci terpisah (untuk paket Cuci & Setrika), dikeringkan tuntas, lalu disetrika sesuai jenis kain.' },
          { step: '04', title: 'Pengemasan & Antar Kembali', desc: 'Pakaian dikemas rapi dan diantar kembali ke rumah, kos, atau apartemen Anda.' },
        ],
        audienceTitle: 'Target Pelanggan & Jenis Pakaian',
        audiences: [
          'Karyawan dan pekerja yang membutuhkan kemeja serta celana kerja rapi setiap pekan',
          'Mahasiswa di Malang Kota untuk baju kuliah dan pakaian presentasi',
          'Keluarga yang ingin memangkas waktu menyetrika tumpukan pakaian mingguan',
          'Pelanggan dengan pakaian sudah dicuci sendiri yang membutuhkan jasa Setrika Saja',
        ],
        faqTitle: 'Pertanyaan Umum Cuci Setrika',
        faqs: [
          {
            q: 'Apa bedanya Cuci & Setrika dengan Laundry Kiloan?',
            a: `Laundry Kiloan (${formatIdr(8000)}/kg) mencakup cuci, kering, dan lipat tanpa setrika penuh. Cuci & Setrika (${washIronRate}/kg) menambahkan penyetrikaan agar pakaian rapi dan siap pakai.`,
          },
          {
            q: 'Apakah bisa memesan Setrika Saja tanpa cuci?',
            a: `Bisa. Layanan Setrika Saja tersedia dengan tarif ${ironOnlyRate}/kg untuk pakaian yang sudah dicuci dan benar-benar kering.`,
          },
          {
            q: 'Apakah melayani bahan pakaian khusus?',
            a: 'Tulis informasi bahan sensitif atau pakaian berisiko luntur pada catatan pemesanan dan sampaikan kepada kurir saat serah terima.',
          },
        ],
        relatedTitle: 'Lihat Layanan & Informasi Terkait',
        relatedLinks: [
          { label: 'Laundry Kiloan', desc: 'Rp8.000/kg untuk pakaian harian cuci kering lipat.', route: '/laundry-kiloan' },
          { label: 'Bed Cover & Sprei', desc: 'Sprei Rp25.000/item dan Bed Cover Rp37.000/item.', route: '/laundry-bed-cover-sprei' },
          { label: 'Daftar Harga Lengkap', desc: 'Lihat seluruh tarif transparan dan biaya antar jemput.', route: '/harga' },
          { label: 'Semua Layanan', desc: 'Kembali ke katalog layanan PickupMe Laundry.', route: '/layanan' },
        ],
        ctaTitle: 'Pakaian Rapi Tanpa Repot Menyetrika Sendiri',
        ctaSubtitle: 'Jadwalkan penjemputan Cuci & Setrika atau Setrika Saja di area Malang Kota hari ini.',
        primaryCta: 'Pesan Cuci & Setrika',
        waCta: 'Chat WhatsApp 0812-9996-1712',
        waPrefill: 'Halo PickupMe Laundry, saya ingin memesan layanan Cuci & Setrika / Setrika Saja di area Malang Kota.',
      },
      en: {
        breadcrumb: 'Wash & Iron',
        eyebrow: 'Ready to Wear · Malang City',
        h1: 'Wash and Iron Service in Malang | Fresh & Crisp',
        lead: 'Complete Wash & Iron at Rp11.000/kg plus Ironing Only at Rp8.000/kg for crisp, ready-to-wear outfits delivered right to your door across Malang City.',
        priceCards: [
          {
            name: 'Wash & Iron',
            price: washIronRate,
            unit: '/kg',
            note: 'Separated wash, thorough dry, neat pressing, and clean packaging.',
            bookingServiceId: 'cuci-dan-setrika',
          },
          {
            name: 'Ironing Only',
            price: ironOnlyRate,
            unit: '/kg',
            note: 'For clothes already washed and dried at home needing crisp pressing.',
            bookingServiceId: 'setrika-saja',
          },
        ],
        highlightsTitle: 'Why Choose Wash & Iron',
        highlights: [
          {
            title: 'Straight-to-Closet Neatness',
            desc: 'Ideal for office shirts, campus wear, trousers, and daily outfits you want crease-free.',
          },
          {
            title: 'Ironing Only Option Available',
            desc: `Already washed your clothes at home? Book Ironing Only at ${ironOnlyRate}/kg.`,
          },
          {
            title: 'Separated Washing & Flat Delivery',
            desc: `Every order is handled separately with flat ${pickupFee} round-trip delivery + ${serviceFee} service fee.`,
          },
        ],
        calcTitle: 'Estimate Examples',
        calcFormula: `Total = (Actual Kg × Rate) + Round-Trip Pickup ${pickupFee} + Service Fee ${serviceFee}`,
        calcExamples: [
          { label: 'Wash & Iron 4 kg', detail: `4 × ${washIronRate} (${formatIdr(44000)}) + ${combinedFee}`, total: formatIdr(56500) },
          { label: 'Wash & Iron 6 kg', detail: `6 × ${washIronRate} (${formatIdr(66000)}) + ${combinedFee}`, total: formatIdr(78500) },
          { label: 'Ironing Only 5 kg', detail: `5 × ${ironOnlyRate} (${formatIdr(40000)}) + ${combinedFee}`, total: formatIdr(52500) },
        ],
        calcFootnote:
          'Final charges follow official scale weight after collection. Please note heat-sensitive fabrics at booking.',
        stepsTitle: 'How Wash & Iron Works',
        steps: [
          { step: '01', title: 'Select Service & Slot', desc: 'Pick Wash & Iron or Ironing Only online or via WhatsApp.' },
          { step: '02', title: 'Pickup & Checklist', desc: 'Courier collects your items in Malang City and logs special care notes.' },
          { step: '03', title: 'Wash & Press', desc: 'Clothes are washed separately (when applicable), dried, and neatly pressed.' },
          { step: '04', title: 'Pack & Deliver', desc: 'Fresh pressed outfits return neatly packed to your door.' },
        ],
        audienceTitle: 'Great For',
        audiences: [
          'Professionals needing crisp office shirts weekly',
          'Students preparing campus and presentation outfits',
          'Families looking to skip hours of home ironing',
          'Households with clean dry clothes needing pressing only',
        ],
        faqTitle: 'Wash & Iron FAQ',
        faqs: [
          {
            q: 'How is Wash & Iron different from Laundry by Weight?',
            a: `Laundry by Weight (${formatIdr(8000)}/kg) is wash, dry, and fold. Wash & Iron (${washIronRate}/kg) adds full pressing.`,
          },
          {
            q: 'Can I book Ironing Only?',
            a: `Yes, Ironing Only is available at ${ironOnlyRate}/kg for garments that are already washed and fully dry.`,
          },
        ],
        relatedTitle: 'Related Services & Pages',
        relatedLinks: [
          { label: 'Laundry by Weight', desc: 'Rp8.000/kg everyday wash, dry, and fold.', route: '/laundry-kiloan' },
          { label: 'Bed Cover & Bedsheets', desc: 'Bedsheets Rp25.000/item and Bed Cover Rp37.000/item.', route: '/laundry-bed-cover-sprei' },
          { label: 'Full Price List', desc: 'Check all official rates and flat fees.', route: '/harga' },
          { label: 'All Services', desc: 'Back to the complete service catalog.', route: '/layanan' },
        ],
        ctaTitle: 'Crisp Clothes Without Spending Hours Ironing',
        ctaSubtitle: 'Schedule Wash & Iron or Ironing Only pickup anywhere in Malang City.',
        primaryCta: 'Book Wash & Iron',
        waCta: 'WhatsApp 0812-9996-1712',
        waPrefill: 'Hi PickupMe Laundry, I would like to book Wash & Iron / Ironing Only in Malang City.',
      },
    };
  }

  // laundry-bed-cover-sprei
  const bedCoverRate = formatIdr(laundryPricing.bedCover.price || 37000);
  const spreiRate = formatIdr(laundryPricing.bedsheet.price || 25000);
  return {
    id: {
      breadcrumb: 'Bed Cover & Sprei',
      eyebrow: 'Perawatan Bedding · Malang Kota',
      h1: 'Laundry Bed Cover dan Sprei Malang',
      lead: 'Rawat kebersihan perlengkapan tidur tanpa repot mencuci atau membawa barang besar ke outlet. PickupMe Laundry melayani cuci Bed Cover Rp37.000/item dan Sprei Rp25.000/item dengan antar jemput langsung di area Malang Kota.',
      priceCards: [
        {
          name: 'Bed Cover',
          price: bedCoverRate,
          unit: '/item',
          note: 'Pencucian bersih, bilas menyeluruh, dan kering tuntas agar tidak bau apek.',
          bookingServiceId: 'bed-cover',
        },
        {
          name: 'Sprei',
          price: spreiRate,
          unit: '/item',
          note: 'Perawatan rapi untuk sprei bersih, lembut, dan nyaman dipakai kembali.',
          bookingServiceId: 'sprei',
        },
      ],
      highlightsTitle: 'Standar Perawatan Bed Cover & Sprei',
      highlights: [
        {
          title: 'Bilas Bersih & Tidak Meninggalkan Residu',
          desc: 'Bed cover tebal membutuhkan ruang pencucian dan pembilasan yang memadai agar deterjen tidak tersisa di dalam serat.',
        },
        {
          title: 'Pengeringan Menyeluruh Anti Bau Apek',
          desc: 'Memastikan bagian dalam tetap kering sempurna sebelum dikemas sehingga aman disimpan dan nyaman digunakan.',
        },
        {
          title: 'Tarif Per Item Jelas + Antar Jemput Tetap',
          desc: `Tidak perlu khawatir barang berat atau hujan. Cukup jadwalkan penjemputan PP ${pickupFee} + biaya layanan ${serviceFee} per transaksi.`,
        },
      ],
      calcTitle: 'Contoh Perhitungan Biaya Bed Cover & Sprei',
      calcFormula: `Total = (Jumlah Bed Cover × ${bedCoverRate}) + (Jumlah Sprei × ${spreiRate}) + Pickup & Delivery PP ${pickupFee} + Biaya Layanan ${serviceFee}`,
      calcExamples: [
        { label: '1 Bed Cover', detail: `${bedCoverRate} + ${combinedFee}`, total: formatIdr(37000 + 12500) },
        { label: '1 Sprei', detail: `${spreiRate} + ${combinedFee}`, total: formatIdr(25000 + 12500) },
        { label: '1 Bed Cover + 1 Sprei', detail: `${bedCoverRate} + ${spreiRate} + ${combinedFee}`, total: formatIdr(37000 + 25000 + 12500) },
      ],
      calcFootnote:
        'Catatan: Tarif dihitung per item sesuai pesanan. Sampaikan kepada kurir bila terdapat noda membandel atau bahan bedding khusus saat serah terima.',
      stepsTitle: 'Proses Pemesanan Cuci Bed Cover & Sprei',
      steps: [
        { step: '01', title: 'Pilih Item Bedding', desc: 'Pilih jumlah Bed Cover dan/atau Sprei melalui halaman Pesan Sekarang atau WhatsApp.' },
        { step: '02', title: 'Penjemputan Praktis', desc: 'Kurir menjemput langsung di rumah, kos, atau apartemen Anda di lima kecamatan Malang Kota.' },
        { step: '03', title: 'Cuci Terpisah & Kering Menyeluruh', desc: 'Bedding dicuci bersih, dibilas tuntas, dan dikeringkan menyeluruh hingga bagian dalam.' },
        { step: '04', title: 'Pengemasan & Antar Kembali', desc: 'Dikemas rapi agar tetap bersih selama perjalanan kembali ke alamat Anda.' },
      ],
      audienceTitle: 'Cocok untuk',
      audiences: [
        'Penggantian rutin sprei setiap 1–2 minggu dan bed cover setiap 2–4 minggu',
        'Keluarga yang tidak memiliki ruang jemur luas atau mesin cuci berkapasitas besar',
        'Mahasiswa kos di Malang Kota saat musim hujan dan udara lembap',
        'Penghuni rumah atau apartemen yang ingin hemat waktu tanpa membawa bedding keluar rumah',
      ],
      faqTitle: 'Pertanyaan Umum Bed Cover & Sprei',
      faqs: [
        {
          q: 'Berapa biaya cuci bed cover dan sprei di Malang Kota?',
          a: `Bed Cover ${bedCoverRate}/item dan Sprei ${spreiRate}/item, belum termasuk biaya pickup & delivery PP ${pickupFee} dan biaya layanan ${serviceFee} per transaksi.`,
        },
        {
          q: 'Apakah bisa menggabungkan bed cover, sprei, dan laundry kiloan dalam satu penjemputan?',
          a: 'Bisa. Anda cukup memesan layanan sesuai kebutuhan dan mengonfirmasi rincian pesanan melalui WhatsApp resmi 0812-9996-1712.',
        },
        {
          q: 'Bagaimana agar bed cover tidak bau apek saat disimpan?',
          a: 'Setelah diterima, keluarkan dari plastik pengantaran jika hendak disimpan jangka panjang di lemari agar sirkulasi udara tetap baik.',
        },
      ],
      relatedTitle: 'Lihat Layanan & Informasi Terkait',
      relatedLinks: [
        { label: 'Laundry Kiloan', desc: 'Rp8.000/kg untuk pakaian harian cuci kering lipat.', route: '/laundry-kiloan' },
        { label: 'Cuci Setrika & Setrika Saja', desc: 'Mulai Rp11.000/kg untuk pakaian rapi siap pakai.', route: '/cuci-setrika' },
        { label: 'Daftar Harga Lengkap', desc: 'Lihat seluruh tarif transparan dan biaya tetap.', route: '/harga' },
        { label: 'Semua Layanan', desc: 'Kembali ke katalog layanan PickupMe Laundry.', route: '/layanan' },
      ],
      ctaTitle: 'Jadwalkan Cuci Bed Cover & Sprei Sekarang',
      ctaSubtitle: 'Tidak perlu repot membawa barang besar keluar rumah—kurir kami jemput di Malang Kota.',
      primaryCta: 'Pesan Cuci Bedding',
      waCta: 'Chat WhatsApp 0812-9996-1712',
      waPrefill: 'Halo PickupMe Laundry, saya ingin memesan layanan Laundry Bed Cover / Sprei di area Malang Kota.',
    },
    en: {
      breadcrumb: 'Bed Cover & Bedsheets',
      eyebrow: 'Bedding Care · Malang City',
      h1: 'Bed Cover and Bedsheet Laundry in Malang',
      lead: 'Keep bulky bedding clean without hauling heavy bags across town. PickupMe Laundry cleans Bed Covers at Rp37.000/item and Bedsheets at Rp25.000/item with doorstep pickup & delivery in Malang City.',
      priceCards: [
        {
          name: 'Bed Cover',
          price: bedCoverRate,
          unit: '/item',
          note: 'Deep rinse and thorough inner drying to prevent musty smells.',
          bookingServiceId: 'bed-cover',
        },
        {
          name: 'Bedsheets',
          price: spreiRate,
          unit: '/item',
          note: 'Fresh, gentle cleaning for soft and comfortable sleep linens.',
          bookingServiceId: 'sprei',
        },
      ],
      highlightsTitle: 'Our Bedding Care Standards',
      highlights: [
        {
          title: 'Deep Rinse Without Residue',
          desc: 'Bulky fabrics need ample drum space so detergent rinses completely out of the fibers.',
        },
        {
          title: 'Complete Inner Drying',
          desc: 'Ensures thick bed cover filling dries thoroughly to stay fresh and odor-free.',
        },
        {
          title: 'Simple Per-Item Pricing',
          desc: `Flat ${pickupFee} round-trip pickup & delivery plus ${serviceFee} service fee across Malang City.`,
        },
      ],
      calcTitle: 'Bedding Cost Examples',
      calcFormula: `Total = (Bed Covers × ${bedCoverRate}) + (Bedsheets × ${spreiRate}) + Round-Trip Pickup ${pickupFee} + Service Fee ${serviceFee}`,
      calcExamples: [
        { label: '1 Bed Cover', detail: `${bedCoverRate} + ${combinedFee}`, total: formatIdr(37000 + 12500) },
        { label: '1 Bedsheet', detail: `${spreiRate} + ${combinedFee}`, total: formatIdr(25000 + 12500) },
        { label: '1 Bed Cover + 1 Bedsheet', detail: `${bedCoverRate} + ${spreiRate} + ${combinedFee}`, total: formatIdr(37000 + 25000 + 12500) },
      ],
      calcFootnote:
        'Prices are per item. Let our courier know about stubborn stains or delicate fabrics at pickup.',
      stepsTitle: 'How to Book Bedding Care',
      steps: [
        { step: '01', title: 'Select Items', desc: 'Choose Bed Covers and/or Bedsheets online or via WhatsApp.' },
        { step: '02', title: 'Doorstep Pickup', desc: 'Courier collects directly from your address in Malang City.' },
        { step: '03', title: 'Clean & Dry Thoroughly', desc: 'Washed separately, deeply rinsed, and dried all the way through.' },
        { step: '04', title: 'Pack & Return', desc: 'Wrapped neatly to stay clean on the way back to your door.' },
      ],
      audienceTitle: 'Best For',
      audiences: [
        'Regular bedsheet care every 1–2 weeks and bed covers every 2–4 weeks',
        'Homes without large washing machines or wide drying racks',
        'Students dealing with rainy, humid Malang weather',
        'Busy households skipping bulky laundry trips',
      ],
      faqTitle: 'Bed Cover & Bedsheet FAQ',
      faqs: [
        {
          q: 'How much do Bed Covers and Bedsheets cost?',
          a: `Bed Covers are ${bedCoverRate}/item and Bedsheets are ${spreiRate}/item, excluding flat ${pickupFee} round-trip pickup & delivery and ${serviceFee} service fee.`,
        },
        {
          q: 'Can I combine bedding with Laundry by Weight in one pickup?',
          a: 'Yes. Mention all items when confirming via WhatsApp 0812-9996-1712.',
        },
      ],
      relatedTitle: 'Related Services & Pages',
      relatedLinks: [
        { label: 'Laundry by Weight', desc: 'Rp8.000/kg everyday wash, dry, and fold.', route: '/laundry-kiloan' },
        { label: 'Wash & Iron / Ironing Only', desc: 'Rp11.000/kg wash & iron, Rp8.000/kg ironing only.', route: '/cuci-setrika' },
        { label: 'Full Price List', desc: 'Review every official rate and flat fee.', route: '/harga' },
        { label: 'All Services', desc: 'Back to the complete service catalog.', route: '/layanan' },
      ],
      ctaTitle: 'Book Bed Cover & Bedsheet Pickup Today',
      ctaSubtitle: 'No bulky bags to carry—we pick up across Malang City.',
      primaryCta: 'Book Bedding Laundry',
      waCta: 'WhatsApp 0812-9996-1712',
      waPrefill: 'Hi PickupMe Laundry, I would like to book Bed Cover / Bedsheet laundry in Malang City.',
    },
  };
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  serviceSlug,
  onNavigate,
}) => {
  const { language } = useTranslation();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const content = getServiceContent(serviceSlug)[language];
  const imgMeta = SERVICE_IMAGES[serviceSlug];
  const waUrl = `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(
    content.waPrefill
  )}`;

  const heroIcon =
    serviceSlug === 'laundry-kiloan' ? (
      <Scale className="w-6 h-6 text-[#32143F]" />
    ) : serviceSlug === 'cuci-setrika' ? (
      <Shirt className="w-6 h-6 text-[#32143F]" />
    ) : (
      <Wind className="w-6 h-6 text-[#32143F]" />
    );

  const goToBooking = (serviceId: string) => {
    trackSafeEvent('booking_click', { service: serviceId, location: serviceSlug });
    if (typeof window !== 'undefined') {
      const target = `/booking?service=${encodeURIComponent(serviceId)}`;
      window.history.pushState({}, '', target);
    }
    onNavigate('/booking');
  };

  return (
    <div className="py-12 md:py-20 bg-[#F7F6F8] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
            { label: language === 'en' ? 'Services' : 'Layanan', href: '/layanan' },
            { label: content.breadcrumb },
          ]}
          onNavigate={onNavigate}
          tone="onLight"
        />

        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mt-6 mb-14">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#32143F]/75">
              {heroIcon}
              <span>{content.eyebrow}</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#32143F] leading-[1.15] tracking-tight">
              {content.h1}
            </h1>
            <p className="text-base sm:text-lg text-[#32143F]/75 leading-relaxed max-w-2xl">
              {content.lead}
            </p>

            {/* Price Card(s) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {content.priceCards.map((card) => (
                <div
                  key={card.name}
                  className="bg-white rounded-3xl p-5 border border-[#32143F]/10 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#32143F]/75">{card.name}</p>
                    <p className="font-display font-extrabold text-3xl text-[#32143F] mt-1">
                      {card.price}
                      <span className="text-sm font-bold text-[#32143F]/60"> {card.unit}</span>
                    </p>
                    <p className="text-xs text-[#32143F]/65 mt-2 leading-relaxed">{card.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToBooking(card.bookingServiceId)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#32143F] text-white font-bold text-sm hover:bg-[#461E58] transition-colors cursor-pointer"
                  >
                    <span>{content.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSafeEvent('whatsapp_click', { location: serviceSlug })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FFC3A5] text-[#32143F] font-bold text-sm hover:bg-[#ffb38d] transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{content.waCta}</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#32143F]/70">
                <MapPin className="w-4 h-4 text-[#66BDEB]" />
                {siteConfig.serviceAreaLabel}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[2rem] overflow-hidden border border-[#32143F]/10 shadow-lg bg-white">
              <OptimizedImage
                asset={{
                  ...mediaAssets[imgMeta.key],
                  alt: language === 'en' ? imgMeta.altEn : imgMeta.altId,
                }}
                priority
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="mb-14">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#32143F] mb-6">
            {content.highlightsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.highlights.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-6 border border-[#32143F]/10 shadow-sm space-y-2"
              >
                <CheckCircle2 className="w-6 h-6 text-[#66BDEB]" />
                <h3 className="font-display font-bold text-lg text-[#32143F]">{item.title}</h3>
                <p className="text-sm text-[#32143F]/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing Calculation & Weighing Policy */}
        <section className="mb-14 bg-white rounded-[2rem] p-6 sm:p-10 border border-[#32143F]/10 shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-[#DCCCF5]/60 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5 text-[#32143F]" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#32143F]">
                {content.calcTitle}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#32143F]/80 mt-1">
                {content.calcFormula}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
            {content.calcExamples.map((ex) => (
              <div
                key={ex.label}
                className="rounded-2xl bg-[#F7F6F8] border border-[#32143F]/10 p-4 space-y-1"
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#32143F]/60">
                  {ex.label}
                </p>
                <p className="text-sm text-[#32143F]/75">{ex.detail}</p>
                <p className="font-display font-extrabold text-xl text-[#32143F] pt-1">
                  {ex.total}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-[#32143F]/70 leading-relaxed">
            {content.calcFootnote}
          </p>
        </section>

        {/* Steps & Audience */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          <div className="lg:col-span-7 bg-white rounded-[2rem] p-6 sm:p-8 border border-[#32143F]/10 shadow-sm">
            <div className="flex items-center gap-2.5 mb-6">
              <Truck className="w-5 h-5 text-[#32143F]" />
              <h2 className="font-display font-extrabold text-2xl text-[#32143F]">
                {content.stepsTitle}
              </h2>
            </div>
            <div className="space-y-4">
              {content.steps.map((s) => (
                <div key={s.step} className="flex gap-4">
                  <span className="font-display font-extrabold text-sm text-[#32143F] bg-[#DCCCF5] w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-base text-[#32143F]">{s.title}</h3>
                    <p className="text-sm text-[#32143F]/70 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#DCCCF5]/40 rounded-[2rem] p-6 sm:p-8 border border-[#32143F]/10">
            <div className="flex items-center gap-2.5 mb-5">
              <Sparkles className="w-5 h-5 text-[#32143F]" />
              <h2 className="font-display font-extrabold text-2xl text-[#32143F]">
                {content.audienceTitle}
              </h2>
            </div>
            <ul className="space-y-3.5">
              {content.audiences.map((aud) => (
                <li key={aud} className="flex items-start gap-2.5 text-sm text-[#32143F]/85 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#32143F] mt-0.5 shrink-0" />
                  <span>{aud}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Service FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#32143F] mb-6">
            {content.faqTitle}
          </h2>
          <div className="space-y-3">
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white rounded-2xl border border-[#32143F]/10 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-[#32143F] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#32143F]/75 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Links */}
        <section className="mb-14">
          <h2 className="font-display font-extrabold text-2xl text-[#32143F] mb-5">
            {content.relatedTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {content.relatedLinks.map((link) => (
              <a
                key={link.route}
                href={link.route}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.route);
                }}
                className="bg-white rounded-2xl p-5 border border-[#32143F]/10 hover:border-[#32143F]/30 shadow-xs hover:shadow-md transition-all group"
              >
                <p className="font-display font-bold text-[#32143F] group-hover:text-[#461E58] flex items-center justify-between gap-2">
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </p>
                <p className="text-xs text-[#32143F]/65 mt-1.5 leading-relaxed">{link.desc}</p>
              </a>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-[#32143F] rounded-[2rem] p-8 sm:p-10 text-center text-white space-y-5 shadow-lg">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
            {content.ctaTitle}
          </h2>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto">
            {content.ctaSubtitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/booking"
              onClick={(e) => {
                e.preventDefault();
                goToBooking(content.priceCards[0].bookingServiceId);
              }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FFC3A5] text-[#32143F] font-bold text-sm hover:bg-[#ffb38d] transition-colors"
            >
              <span>{content.primaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 text-white font-bold text-sm hover:bg-white/10 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{content.waCta}</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
