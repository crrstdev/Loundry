import type { ServiceId } from '../config/pricingConfig';

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  subSections?: Array<{
    heading: string;
    paragraphs: string[];
  }>;
}

export interface LocalizedBlogArticleContent {
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  readTimeLabel: string;
  imageAlt: string;
  intro: string[];
  sections: BlogArticleSection[];
  conclusion: string;
  ctaLabel: string;
}

export interface BlogArticle {
  slug: string;
  publishedAt: string;
  updatedAt: string;
  authorName: string;
  imageKey:
    | 'heroFoldedLaundry'
    | 'clayWashingMachine'
    | 'clayDetergentBasket'
    | 'clayFoldedDelivery'
    | 'freshBeddingLinen'
    | 'hangingGarmentCare'
    | 'pickupLaundryBag'
    | 'facilityMachines'
    | 'courierTeam';
  /** Root-relative static image path for SSR og:image & JSON-LD */
  imageUrlPath: string;
  imageWidth: number;
  imageHeight: number;
  relatedServiceIds: ServiceId[];
  relatedSlugs: string[];
  id: LocalizedBlogArticleContent;
  en: LocalizedBlogArticleContent;
}

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  {
    slug: 'tips-memilih-jasa-laundry-di-malang',
    publishedAt: '2026-11-12',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'courierTeam',
    imageUrlPath: '/src/assets/images/courier_pickup_team_1797590618936.webp',
    imageWidth: 1200,
    imageHeight: 896,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika'],
    relatedSlugs: ['perbedaan-laundry-kiloan-dan-cuci-setrika', 'cara-menjaga-pakaian-tetap-wangi-dan-bersih'],
    id: {
      title: 'Tips Memilih Jasa Laundry di Malang Kota yang Rapi dan Transparan',
      metaTitle: 'Tips Memilih Jasa Laundry di Malang Kota | PickupMe Laundry',
      metaDescription:
        'Panduan memilih jasa laundry antar jemput di Malang Kota: cek pencucian terpisah, transparansi harga, checklist barang, dan kejelasan area layanan.',
      excerpt:
        'Sebelum menitipkan pakaian harian atau sprei, perhatikan lima indikator praktis agar hasil cucian rapi, higienis, dan bebas salah hitung.',
      category: 'Panduan Laundry',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Kurir PickupMe Laundry menjemput cucian pelanggan di area perumahan Malang Kota',
      intro: [
        'Bagi mahasiswa, pekerja kantoran, hingga keluarga muda di Malang Kota, menggunakan jasa laundry membantu menghemat banyak waktu di tengah aktivitas harian. Namun, tidak semua layanan laundry menerapkan standar pencucian dan pencatatan yang sama.',
        'Agar pakaian tetap awet, tidak tertukar, dan biaya sesuai kesepakatan sejak awal, ada beberapa hal sederhana yang sebaiknya diperiksa sebelum memilih layanan laundry.',
      ],
      sections: [
        {
          heading: '1. Pastikan Pesanan Dicuci Secara Terpisah',
          paragraphs: [
            'Mencuci pakaian dari beberapa pelanggan sekaligus di satu mesin meningkatkan risiko baju tertukar, luntur, maupun kurang higienis. Tanyakan apakah laundry memisahkan setiap pesanan pelanggan sejak tahap penimbangan hingga pengemasan.',
          ],
        },
        {
          heading: '2. Periksa Transparansi Harga dan Biaya Antar Jemput',
          paragraphs: [
            'Layanan yang rapi selalu mencantumkan tarif per kilogram atau per item sejak awal, termasuk biaya tambahan jika menggunakan fasilitas antar jemput.',
          ],
          bullets: [
            'Cek tarif layanan dasar (kiloan, cuci setrika, bed cover, atau sprei).',
            'Pastikan apakah biaya antar jemput dihitung tetap per transaksi atau per kilometer.',
            'Minta konfirmasi berat aktual sebelum pembayaran.',
          ],
        },
        {
          heading: '3. Ada Pencatatan Checklist Saat Serah Terima',
          paragraphs: [
            'Pencatatan jumlah dan kondisi pakaian sebelum dicuci membantu kedua belah pihak menghindari kesalahpahaman. Bila ada pakaian berisiko luntur atau bernoda sejak awal, sampaikan langsung kepada kurir agar tercatat dengan jelas.',
          ],
          subSections: [
            {
              heading: 'Apa yang sebaiknya dicatat?',
              paragraphs: [
                'Minimal jumlah atasan, celana, jaket, bed cover atau sprei, serta catatan khusus mengenai warna mudah luntur atau kerusakan awal pada kancing dan resleting.',
              ],
            },
          ],
        },
        {
          heading: '4. Kejelasan Area Layanan dan Jadwal Pickup',
          paragraphs: [
            'Di Malang Kota, kepastian jadwal penjemputan di kecamatan Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang sangat penting agar Anda tidak perlu menunggu terlalu lama.',
          ],
        },
      ],
      conclusion:
        'Dengan memeriksa pemisahan pesanan, kejelasan tarif, checklist serah terima, dan kepastian jadwal, rutinitas laundry di Malang Kota menjadi jauh lebih tenang. PickupMe Laundry menerapkan seluruh langkah tersebut untuk setiap penjemputan.',
      ctaLabel: 'Lihat Daftar Harga Transparan',
    },
    en: {
      title: 'How to Choose a Reliable Laundry Service in Malang City',
      metaTitle: 'Tips for Choosing a Laundry Service in Malang | PickupMe',
      metaDescription:
        'Practical guide to picking a laundry pickup service in Malang City: separated washing, transparent rates, handover checklists, and clear schedules.',
      excerpt:
        'Before handing over everyday clothes or bedding, check five simple standards to keep your laundry hygienic, accurate, and stress-free.',
      category: 'Laundry Guide',
      readTimeLabel: '4 min read',
      imageAlt: 'PickupMe Laundry courier collecting customer laundry in a Malang City neighborhood',
      intro: [
        'For students, office workers, and families in Malang City, a dependable laundry service saves valuable hours every week. Still, not every laundry applies the same hygiene and logging standards.',
        'Checking a few practical criteria ahead of time helps keep your clothes safe, accurately counted, and fairly priced.',
      ],
      sections: [
        {
          heading: '1. Confirm Separated Washing per Customer',
          paragraphs: [
            'Mixing loads from multiple customers raises the risk of lost socks, color transfer, and hygiene issues. Ask whether every order is washed separately from intake to packaging.',
          ],
        },
        {
          heading: '2. Review Transparent Pricing and Delivery Fees',
          paragraphs: [
            'A trustworthy service displays rates per kg or per item upfront, including whether pickup and delivery fees are flat or distance-based.',
          ],
          bullets: [
            'Check unit pricing for wash & fold, wash & iron, bed covers, and bedsheets.',
            'Ask whether round-trip pickup & delivery is a flat per-order fee.',
            'Confirm actual weighed total before making payment.',
          ],
        },
        {
          heading: '3. Look for a Handover Checklist',
          paragraphs: [
            'Recording item counts and existing garment conditions at pickup prevents misunderstandings. Disclose color-bleeding risks or pre-existing stains so the team can handle them carefully.',
          ],
        },
        {
          heading: '4. Clear Service Area and Pickup Windows',
          paragraphs: [
            'Across Klojen, Blimbing, Lowokwaru, Sukun, and Kedungkandang, clear morning, afternoon, and evening pickup slots keep your day predictable.',
          ],
        },
      ],
      conclusion:
        'Checking separation, pricing clarity, checklists, and pickup slots helps you choose with confidence. PickupMe Laundry follows these steps on every order in Malang City.',
      ctaLabel: 'View Transparent Pricing',
    },
  },
  {
    slug: 'perbedaan-laundry-kiloan-dan-cuci-setrika',
    publishedAt: '2026-11-18',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'heroFoldedLaundry',
    imageUrlPath: '/src/assets/images/hero_folded_laundry_1797590617631.webp',
    imageWidth: 1200,
    imageHeight: 896,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika', 'setrika-saja'],
    relatedSlugs: ['tips-memilih-jasa-laundry-di-malang', 'cara-merawat-pakaian-agar-tidak-cepat-rusak'],
    id: {
      title: 'Perbedaan Laundry Kiloan dan Cuci Setrika: Mana yang Paling Pas?',
      metaTitle: 'Perbedaan Laundry Kiloan dan Cuci Setrika | PickupMe Laundry',
      metaDescription:
        'Pahami perbedaan layanan laundry kiloan, cuci dan setrika, serta setrika saja agar lebih hemat dan sesuai kebutuhan pakaian harian Anda.',
      excerpt:
        'Bingung memilih antara Laundry Kiloan Rp8.000/kg atau Cuci dan Setrika Rp11.000/kg? Simak perbandingan proses, hasil akhir, dan rekomendasi pemakaiannya.',
      category: 'Edukasi Layanan',
      readTimeLabel: '3 menit baca',
      imageAlt: 'Tumpukan pakaian bersih hasil laundry kiloan dan cuci setrika PickupMe Laundry',
      intro: [
        'Banyak pelanggan bertanya kapan sebaiknya memilih Laundry Kiloan dan kapan lebih tepat menggunakan paket Cuci dan Setrika. Keduanya sama-sama dicuci bersih secara terpisah, tetapi memiliki tahap penyelesaian yang berbeda.',
      ],
      sections: [
        {
          heading: 'Apa Itu Laundry Kiloan?',
          paragraphs: [
            'Pada layanan Laundry Kiloan, pakaian ditimbang, dicuci terpisah, dikeringkan secara higienis, lalu dilipat rapi dan dikemas tanpa tahap penyetrikaan penuh. Di PickupMe Laundry, tarif Laundry Kiloan mulai Rp8.000/kg.',
          ],
          bullets: [
            'Cocok untuk kaos rumah, pakaian olahraga, celana santai, dan handuk.',
            'Pilihan hemat untuk kebutuhan mingguan dalam jumlah cukup banyak.',
          ],
        },
        {
          heading: 'Apa Itu Layanan Cuci dan Setrika?',
          paragraphs: [
            'Paket Cuci dan Setrika mencakup seluruh proses Laundry Kiloan ditambah penyetrikaan uap terkontrol agar pakaian bebas kusut dan langsung siap pakai. Tarif layanan ini Rp11.000/kg.',
          ],
          bullets: [
            'Ideal untuk kemeja kerja, baju kuliah, celana bahan, dan pakaian bepergian.',
            'Menghemat waktu karena pakaian dapat langsung digantung atau disimpan di lemari.',
          ],
        },
        {
          heading: 'Kapan Menggunakan Jasa Setrika Saja?',
          paragraphs: [
            'Jika pakaian sudah Anda cuci dan jemur sendiri di rumah tetapi menumpuk belum disetrika, layanan Setrika Saja (Rp8.000/kg) membantu merapikan pakaian tanpa perlu mencuci ulang.',
          ],
        },
      ],
      conclusion:
        'Anda bahkan bisa menggabungkan kebutuhan dalam dua pesanan berbeda—misalnya baju kerja masuk paket Cuci dan Setrika, sedangkan pakaian santai masuk Laundry Kiloan. Cek estimasi biaya langsung di halaman pemesanan PickupMe Laundry.',
      ctaLabel: 'Hitung Estimasi Biaya',
    },
    en: {
      title: 'Laundry by Weight vs. Wash & Iron: Which One Fits Your Routine?',
      metaTitle: 'Laundry by Weight vs Wash & Iron | PickupMe Laundry',
      metaDescription:
        'Compare Laundry by Weight, Wash & Iron, and Ironing Only services so you can choose the right care for everyday and office clothes.',
      excerpt:
        'Choosing between Laundry by Weight (Rp8.000/kg) and Wash & Iron (Rp11.000/kg)? See the process difference and when to use each option.',
      category: 'Service Guide',
      readTimeLabel: '3 min read',
      imageAlt: 'Neatly folded clean laundry stack prepared by PickupMe Laundry',
      intro: [
        'Customers often ask whether to book Laundry by Weight or Wash & Iron. Both include separated hygienic washing and drying, with the key difference in the finishing stage.',
      ],
      sections: [
        {
          heading: 'What Is Laundry by Weight?',
          paragraphs: [
            'Clothes are weighed, washed separately, hygienically dried, and neatly folded without full ironing. At PickupMe Laundry, Laundry by Weight is Rp8.000/kg.',
          ],
          bullets: [
            'Great for t-shirts, activewear, casual bottoms, and towels.',
            'Budget-friendly for regular weekly loads.',
          ],
        },
        {
          heading: 'What Is Wash & Iron?',
          paragraphs: [
            'Wash & Iron adds temperature-controlled steam pressing so garments come back crisp and ready to wear. The rate is Rp11.000/kg.',
          ],
          bullets: [
            'Ideal for office shirts, campus outfits, trousers, and travel wear.',
            'Saves time so clothes go straight into your closet.',
          ],
        },
        {
          heading: 'When Should You Pick Ironing Only?',
          paragraphs: [
            'If you already washed and dried your clothes at home and only want them pressed neatly, Ironing Only (Rp8.000/kg) handles the finishing step.',
          ],
        },
      ],
      conclusion:
        'Pick the finish that matches your schedule and garment types. Estimate your order quickly on the PickupMe Laundry booking page.',
      ctaLabel: 'Estimate Your Order',
    },
  },
  {
    slug: 'cara-merawat-pakaian-agar-tidak-cepat-rusak',
    publishedAt: '2026-11-24',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'hangingGarmentCare',
    imageUrlPath: '/src/assets/images/hanging_garment_care_1797590618510.webp',
    imageWidth: 896,
    imageHeight: 1200,
    relatedServiceIds: ['cuci-dan-setrika', 'setrika-saja'],
    relatedSlugs: ['cara-memisahkan-pakaian-berwarna-dan-putih', 'panduan-merawat-jaket-dan-pakaian-tebal'],
    id: {
      title: 'Cara Merawat Pakaian Agar Tidak Cepat Rusak dan Tetap Awet',
      metaTitle: 'Cara Merawat Pakaian Agar Awet | PickupMe Laundry',
      metaDescription:
        'Tips praktis merawat pakaian sehari-hari agar warna tidak cepat pudar, serat kain tetap halus, dan bentuk baju tidak melar.',
      excerpt:
        'Kebiasaan kecil saat mencuci, menjemur, dan menyetrika sangat menentukan usia pakaian favorit Anda. Terapkan langkah sederhana berikut.',
      category: 'Perawatan Pakaian',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Pakaian bersih tergantung rapi setelah proses perawatan kain di PickupMe Laundry',
      intro: [
        'Pakaian yang cepat melar, berbulu, atau pudar biasanya bukan hanya dipengaruhi kualitas kain, tetapi juga cara pencucian dan penyimpanan yang kurang tepat.',
      ],
      sections: [
        {
          heading: '1. Baca Label Perawatan Sebelum Mencuci',
          paragraphs: [
            'Label kecil di bagian dalam baju memuat petunjuk suhu air, jenis pengeringan, dan batas panas setrika. Mengikuti label ini mengurangi risiko kain menyusut atau sablon rusak.',
          ],
        },
        {
          heading: '2. Balik Pakaian dan Tutup Resleting',
          paragraphs: [
            'Membalik kaos bersablon dan pakaian berwarna gelap melindungi permukaannya dari gesekan selama pencucian. Pastikan pula resleting celana atau jaket tertutup agar tidak mengait bahan halus.',
          ],
        },
        {
          heading: '3. Hindari Deterjen Berlebihan',
          paragraphs: [
            'Takaran deterjen yang terlalu banyak justru meninggalkan residu sabun yang membuat kain terasa kaku dan warnanya terlihat kusam.',
          ],
        },
        {
          heading: '4. Simpan Pakaian dalam Kondisi Benar-Benar Kering',
          paragraphs: [
            'Menyimpan baju yang masih sedikit lembap memicu bau apek dan jamur, terutama saat musim hujan di Malang. Pastikan setiap lipatan benar-benar kering sebelum masuk lemari.',
          ],
        },
      ],
      conclusion:
        'Perawatan rutin membuat pakaian favorit lebih tahan lama dan selalu nyaman dipakai. Bila tidak sempat menyortir dan menyetrika sendiri, beri catatan perawatan saat memesan PickupMe Laundry.',
      ctaLabel: 'Lihat Layanan Cuci & Setrika',
    },
    en: {
      title: 'How to Care for Your Clothes So They Last Longer',
      metaTitle: 'How to Care for Everyday Clothes | PickupMe Laundry',
      metaDescription:
        'Simple habits for washing, drying, and storing garments so colors stay bright, fabrics stay soft, and clothes keep their shape.',
      excerpt:
        'Small daily laundry habits have a big impact on fabric lifespan. Follow these practical tips to protect your favorite outfits.',
      category: 'Garment Care',
      readTimeLabel: '4 min read',
      imageAlt: 'Freshly cared-for garments hanging neatly on hangers',
      intro: [
        'Stretched necklines, faded colors, and pilling are often caused by routine washing and drying mistakes rather than poor fabric quality.',
      ],
      sections: [
        {
          heading: '1. Check the Care Label First',
          paragraphs: [
            'Care labels tell you safe water temperatures, drying methods, and ironing heat limits so prints and delicate fibers stay intact.',
          ],
        },
        {
          heading: '2. Turn Garments Inside Out and Zip Up',
          paragraphs: [
            'Turning dark and printed clothes inside out minimizes friction, while closing zippers prevents snagging on lighter fabrics.',
          ],
        },
        {
          heading: '3. Avoid Overusing Detergent',
          paragraphs: [
            'Too much detergent leaves residue behind, making fabrics stiff and trapping dullness over time.',
          ],
        },
        {
          heading: '4. Store Only Completely Dry Clothes',
          paragraphs: [
            'Even slight dampness inside a closet leads to musty odors, especially during Malang’s rainy season.',
          ],
        },
      ],
      conclusion:
        'Consistent care keeps garments looking neat longer. Add special garment notes whenever you schedule a pickup with PickupMe Laundry.',
      ctaLabel: 'Explore Wash & Iron',
    },
  },
  {
    slug: 'tips-mencuci-bed-cover-dan-sprei',
    publishedAt: '2026-11-30',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'freshBeddingLinen',
    imageUrlPath: '/src/assets/images/fresh_bedding_linen_1797590618409.webp',
    imageWidth: 1200,
    imageHeight: 896,
    relatedServiceIds: ['bed-cover', 'sprei'],
    relatedSlugs: ['cara-menjaga-pakaian-tetap-wangi-dan-bersih', 'tips-menghilangkan-noda-pada-pakaian'],
    id: {
      title: 'Tips Mencuci Bed Cover dan Sprei Agar Bersih, Segar, dan Tidak Bau Apek',
      metaTitle: 'Tips Mencuci Bed Cover dan Sprei | PickupMe Laundry Malang',
      metaDescription:
        'Panduan frekuensi mencuci sprei dan bed cover, cara pengeringan agar tidak bau apek, serta layanan cuci bed cover antar jemput di Malang Kota.',
      excerpt:
        'Sprei dan bed cover menyimpan debu, keringat, dan tungau setiap malam. Simak cara mencuci dan mengeringkannya agar tetap lembut.',
      category: 'Perawatan Bedding',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Sprei dan bed cover putih bersih serta segar setelah dicuci rapi',
      intro: [
        'Perlengkapan tidur yang bersih sangat mendukung kenyamanan istirahat. Sayangnya, ukuran bed cover yang besar sering sulit dicuci tuntas menggunakan mesin cuci rumah tangga.',
      ],
      sections: [
        {
          heading: 'Seberapa Sering Sprei dan Bed Cover Perlu Dicuci?',
          paragraphs: [
            'Idealnya sprei dan sarung bantal diganti serta dicuci setiap 1 hingga 2 minggu sekali. Untuk bed cover, pencucian setiap 2 hingga 4 minggu sudah cukup kecuali terkena noda atau saat udara sangat lembap.',
          ],
        },
        {
          heading: 'Gunakan Ruang Mesin yang Cukup',
          paragraphs: [
            'Memaksakan bed cover tebal masuk ke mesin kecil membuat bilasan tidak bersih sehingga sisa deterjen tertinggal di serat kapas. Mesin berkapasitas besar membantu putaran air merata dan menjaga isi bed cover tetap mengembang.',
          ],
        },
        {
          heading: 'Pastikan Kering Menyeluruh Hingga Bagian Dalam',
          paragraphs: [
            'Bagian dalam bed cover sering masih lembap meski permukaan luar terasa kering. Pengeringan yang kurang tuntas adalah penyebab utama bau apek saat bed cover disimpan dalam plastik.',
          ],
        },
      ],
      conclusion:
        'Di PickupMe Laundry Malang Kota, layanan cuci Sprei tersedia Rp25.000/item dan Bed Cover Rp37.000/item dengan penjemputan langsung ke rumah atau kos Anda.',
      ctaLabel: 'Pesan Cuci Bed Cover & Sprei',
    },
    en: {
      title: 'How to Wash Bed Covers and Bedsheets Without Musty Odors',
      metaTitle: 'How to Wash Bed Covers & Bedsheets | PickupMe Laundry',
      metaDescription:
        'Learn how often to wash bedsheets and bed covers, why machine capacity matters, and how thorough drying prevents musty smells.',
      excerpt:
        'Fresh bedding improves sleep quality. Here is how to keep bulky bed covers and bedsheets clean, fluffy, and completely odor-free.',
      category: 'Bedding Care',
      readTimeLabel: '4 min read',
      imageAlt: 'Freshly laundered crisp bedsheets and bed cover',
      intro: [
        'Clean bedding makes every night more comfortable, yet bulky bed covers are often too heavy for standard home washing machines to rinse thoroughly.',
      ],
      sections: [
        {
          heading: 'How Often Should You Wash Bedding?',
          paragraphs: [
            'Bedsheets and pillowcases are best washed every 1 to 2 weeks, while bed covers typically need washing every 2 to 4 weeks depending on humidity and use.',
          ],
        },
        {
          heading: 'Give Bulky Fabrics Enough Drum Space',
          paragraphs: [
            'Squeezing a thick bed cover into a small machine prevents detergent from rinsing out properly. Large-capacity machines allow even water flow and help preserve filling loft.',
          ],
        },
        {
          heading: 'Dry Completely All the Way Through',
          paragraphs: [
            'Hidden moisture inside bed cover filling is the number one cause of musty smells after storage.',
          ],
        },
      ],
      conclusion:
        'PickupMe Laundry cleans Bedsheets (Rp25.000/item) and Bed Covers (Rp37.000/item) with doorstep pickup and delivery across Malang City.',
      ctaLabel: 'Book Bed Cover & Bedsheet Care',
    },
  },
  {
    slug: 'cara-memisahkan-pakaian-berwarna-dan-putih',
    publishedAt: '2026-12-04',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'pickupLaundryBag',
    imageUrlPath: '/src/assets/images/pickup_laundry_bag_1797590618933.webp',
    imageWidth: 896,
    imageHeight: 1200,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika'],
    relatedSlugs: ['cara-merawat-pakaian-agar-tidak-cepat-rusak', 'tips-menghilangkan-noda-pada-pakaian'],
    id: {
      title: 'Cara Memisahkan Pakaian Berwarna dan Putih Sebelum Dicuci',
      metaTitle: 'Cara Memisahkan Pakaian Berwarna dan Putih | PickupMe',
      metaDescription:
        'Panduan praktis memisahkan baju putih, warna gelap, warna cerah, dan pakaian berisiko luntur sebelum masuk mesin cuci atau diserahkan ke kurir.',
      excerpt:
        'Mencegah baju putih berubah kusam atau terkena luntur jauh lebih mudah daripada memperbaikinya. Terapkan aturan sortir cepat ini.',
      category: 'Tips Mencuci',
      readTimeLabel: '3 menit baca',
      imageAlt: 'Tas laundry siap dijemput dengan pemisahan pakaian rapi',
      intro: [
        'Salah satu insiden paling sering terjadi saat mencuci adalah pakaian putih berubah menjadi kemerahan atau keabu-abuan akibat tercampur dengan pakaian berwarna yang mudah luntur.',
      ],
      sections: [
        {
          heading: 'Kelompokkan Berdasarkan Warna dan Risiko Luntur',
          paragraphs: [
            'Sebelum mencuci atau menyerahkan cucian ke kurir PickupMe Laundry, pisahkan pakaian menjadi minimal tiga kelompok sederhana:',
          ],
          bullets: [
            'Pakaian putih bersih (kemeja putih, kaos putih, seragam).',
            'Pakaian warna lembut atau terang (pastel, abu muda, krem).',
            'Pakaian warna gelap dan berisiko luntur (jeans baru, merah tua, hitam pekat, batik baru).',
          ],
        },
        {
          heading: 'Pisahkan Juga Berdasarkan Berat Kain',
          paragraphs: [
            'Selain warna, memisahkan kain tebal seperti jeans atau handuk dari bahan tipis seperti blouse membantu mencegah gesekan berlebihan dan mempercepat pengeringan merata.',
          ],
        },
        {
          heading: 'Beri Tanda Khusus untuk Pakaian Mudah Luntur',
          paragraphs: [
            'Bila Anda memiliki pakaian baru yang belum pernah dicuci, masukkan ke kantong terpisah dan beri tahu kurir saat pengecekan checklist serah terima.',
          ],
        },
      ],
      conclusion:
        'Kebiasaan memisahkan pakaian hanya butuh satu menit tetapi melindungi warna baju favorit dalam jangka panjang.',
      ctaLabel: 'Pesan Laundry Antar Jemput',
    },
    en: {
      title: 'How to Separate Colored and White Clothes Before Washing',
      metaTitle: 'Separating Colored & White Clothes | PickupMe Laundry',
      metaDescription:
        'Quick sorting guide for whites, pastels, darks, and color-bleeding garments to prevent dye transfer before washing or courier pickup.',
      excerpt:
        'Preventing dye transfer takes one minute of sorting and saves your white shirts from turning pink or gray.',
      category: 'Washing Tips',
      readTimeLabel: '3 min read',
      imageAlt: 'Sorted laundry bag prepared for doorstep pickup',
      intro: [
        'Accidental dye transfer is one of the most common laundry headaches. Sorting garments beforehand is far easier than trying to fix stained whites afterward.',
      ],
      sections: [
        {
          heading: 'Sort by Color Group',
          paragraphs: [
            'Group your laundry into at least three simple piles before washing or handing it over to a courier:',
          ],
          bullets: [
            'Pure whites (dress shirts, tees, uniforms).',
            'Light and pastel tones (beige, light gray, soft colors).',
            'Darks and dye-risk items (new denim, deep red, black, freshly dyed batik).',
          ],
        },
        {
          heading: 'Separate Heavy and Delicate Fabrics',
          paragraphs: [
            'Keeping heavy towels and denim apart from delicate blouses reduces abrasion and helps loads dry evenly.',
          ],
        },
        {
          heading: 'Flag Dye-Risk Items on the Checklist',
          paragraphs: [
            'Place new garments prone to bleeding in a separate pouch and let your PickupMe Laundry courier note it during handover.',
          ],
        },
      ],
      conclusion:
        'Simple sorting protects both bright whites and rich dark colors over many washes.',
      ctaLabel: 'Schedule a Pickup',
    },
  },
  {
    slug: 'tips-menghilangkan-noda-pada-pakaian',
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'clayDetergentBasket',
    imageUrlPath: '/src/assets/images/clay_detergent_basket_1797672675299.webp',
    imageWidth: 1024,
    imageHeight: 1024,
    relatedServiceIds: ['cuci-dan-setrika', 'laundry-kiloan'],
    relatedSlugs: ['cara-merawat-pakaian-agar-tidak-cepat-rusak', 'cara-memisahkan-pakaian-berwarna-dan-putih'],
    id: {
      title: 'Tips Menghilangkan Noda pada Pakaian Secara Aman',
      metaTitle: 'Tips Menghilangkan Noda pada Pakaian | PickupMe Laundry',
      metaDescription:
        'Cara aman menangani noda kopi, minyak, keringat, dan tinta pada pakaian tanpa merusak serat kain atau memudarkan warna.',
      excerpt:
        'Noda baru jauh lebih mudah dibersihkan jika ditangani dengan benar. Hindari menggosok terlalu keras dan gunakan teknik sesuai jenis nodanya.',
      category: 'Perawatan Pakaian',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Ilustrasi botol deterjen lembut dan keranjang cucian bersih PickupMe Laundry',
      intro: [
        'Tumpahan kopi, kuah makanan, atau keringat di kerah sering membuat panik. Penanganan awal yang salah—seperti menggosok keras dengan air panas—justru dapat mengunci noda permanen pada serat kain.',
      ],
      sections: [
        {
          heading: '1. Tepuk Perlahan, Jangan Digosok',
          paragraphs: [
            'Segera serap cairan berlebih menggunakan tisu kering atau kain bersih dengan cara ditepuk perlahan agar noda tidak melebar.',
          ],
        },
        {
          heading: '2. Kenali Karakter Jenis Noda',
          paragraphs: [
            'Pendekatan suhu air yang tepat sangat membantu proses pembersihan:',
          ],
          bullets: [
            'Noda kopi atau teh: bilas sisi belakang kain dengan air dingin mengalir sebelum dicuci.',
            'Noda minyak atau makanan: oleskan sedikit cairan pencuci piring lembut sebelum pencucian biasa.',
            'Noda keringat di kerah: rendam singkat bagian bernoda dengan air dingin dan deterjen lembut.',
          ],
        },
        {
          heading: '3. Hindari Mengeringkan Pakaian yang Masih Bernoda',
          paragraphs: [
            'Panas pengering atau setrika dapat membuat noda menempel permanen. Pastikan noda benar-benar memudar sebelum masuk tahap pengeringan panas.',
          ],
        },
      ],
      conclusion:
        'Jika Anda menemukan noda membandel sebelum penjemputan, tuliskan pada kolom catatan pemesanan dan sampaikan kepada kurir agar tim kami dapat melakukan pengecekan kondisi awal.',
      ctaLabel: 'Lihat Layanan PickupMe Laundry',
    },
    en: {
      title: 'Safe Tips for Handling Everyday Stains on Clothes',
      metaTitle: 'Tips for Removing Stains Safely | PickupMe Laundry',
      metaDescription:
        'Learn how to blot and pre-treat coffee, oil, and sweat stains safely without damaging delicate fabrics or locking stains in place.',
      excerpt:
        'Fresh stains respond best to gentle, timely care. Avoid harsh scrubbing and pick the right water temperature for each stain type.',
      category: 'Garment Care',
      readTimeLabel: '4 min read',
      imageAlt: 'Soft detergent bottle and clean laundry basket illustration',
      intro: [
        'Coffee spills, cooking oil, and collar marks are easy to worsen if scrubbed aggressively or rinsed with hot water right away.',
      ],
      sections: [
        {
          heading: '1. Blot Gently, Never Scrub Hard',
          paragraphs: [
            'Absorb excess liquid using a clean paper towel or cloth so the stain does not spread deeper into the weave.',
          ],
        },
        {
          heading: '2. Match Treatment to the Stain',
          paragraphs: [
            'Use gentle steps tailored to common household stains:',
          ],
          bullets: [
            'Coffee or tea: flush from the back of the fabric with cool running water.',
            'Grease or oil: dab a drop of mild dish soap before normal washing.',
            'Collar sweat marks: pre-soak briefly in cool water with mild detergent.',
          ],
        },
        {
          heading: '3. Avoid High Heat Until the Stain Is Gone',
          paragraphs: [
            'Dryer heat and hot irons can permanently set stains into fibers. Double-check before ironing.',
          ],
        },
      ],
      conclusion:
        'Always mention visible stains in your booking notes so our courier can record them accurately during pickup inspection.',
      ctaLabel: 'Browse Laundry Services',
    },
  },
  {
    slug: 'panduan-merawat-jaket-dan-pakaian-tebal',
    publishedAt: '2026-12-14',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'facilityMachines',
    imageUrlPath: '/src/assets/images/laundry_facility_machines_1797590618438.webp',
    imageWidth: 1376,
    imageHeight: 768,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika'],
    relatedSlugs: ['cara-merawat-pakaian-agar-tidak-cepat-rusak', 'tips-mencuci-bed-cover-dan-sprei'],
    id: {
      title: 'Panduan Merawat Jaket, Hoodie, dan Pakaian Tebal di Kota Malang',
      metaTitle: 'Panduan Merawat Jaket & Hoodie | PickupMe Laundry Malang',
      metaDescription:
        'Tips mencuci dan menyimpan jaket, hoodie, serta pakaian tebal agar tidak berbau apek atau rusak saat cuaca sejuk dan hujan di Malang.',
      excerpt:
        'Cuaca Malang yang sejuk membuat jaket dan hoodie sering dipakai. Ketahui cara menjaga kebersihan dan bentuk pakaian tebal agar awet.',
      category: 'Perawatan Pakaian',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Ruang mesin cuci modern bersih di fasilitas PickupMe Laundry Malang Kota',
      intro: [
        'Suhu udara Malang yang cenderung sejuk pada pagi dan malam hari membuat jaket, sweater, dan hoodie menjadi pakaian wajib. Namun, bahan tebal mudah menyimpan lembap jika jarang dirawat.',
      ],
      sections: [
        {
          heading: '1. Jangan Langsung Melipat Setelah Dipakai',
          paragraphs: [
            'Angin-anginkan jaket setelah beraktivitas di luar ruangan sebelum disimpan agar sisa keringat dan kelembapan tidak berubah menjadi bau kurang sedap.',
          ],
        },
        {
          heading: '2. Tutup Kancing dan Resleting Saat Mencuci',
          paragraphs: [
            'Jaket dengan resleting logam atau kancing besar sebaiknya ditutup penuh dan dibalik agar tidak merusak bagian dalam kain lain maupun drum mesin cuci.',
          ],
        },
        {
          heading: '3. Hindari Setrika Panas Langsung pada Bahan Sintetis',
          paragraphs: [
            'Jaket parasut, windbreaker, dan lapisan anti-air sensitif terhadap suhu tinggi. Cukup rapikan dengan gantungan saat pengeringan dan simpan di area bersirkulasi udara baik.',
          ],
        },
      ],
      conclusion:
        'Untuk jaket berbahan khusus seperti kulit atau wol, selalu periksa label perawatan terlebih dahulu dan konsultasikan ke admin WhatsApp PickupMe Laundry sebelum penjemputan.',
      ctaLabel: 'Tanya via WhatsApp',
    },
    en: {
      title: 'Caring for Jackets, Hoodies, and Heavy Layers in Malang Weather',
      metaTitle: 'Jacket & Hoodie Care Guide | PickupMe Laundry Malang',
      metaDescription:
        'Tips for washing, drying, and storing jackets, hoodies, and thick layers so they stay fresh and keep their shape in Malang’s cool climate.',
      excerpt:
        'Malang’s cool mornings make jackets a daily staple. Keep heavy layers clean, odor-free, and well-shaped with these simple steps.',
      category: 'Garment Care',
      readTimeLabel: '4 min read',
      imageAlt: 'Clean modern washing machines at PickupMe Laundry facility in Malang City',
      intro: [
        'Cool mornings and rainy afternoons in Malang mean jackets, hoodies, and sweaters get heavy rotation—and trap moisture easily if not aired and cleaned properly.',
      ],
      sections: [
        {
          heading: '1. Air Out After Wearing',
          paragraphs: [
            'Hang jackets in a breezy spot after wearing them outdoors before placing them back in a wardrobe.',
          ],
        },
        {
          heading: '2. Fasten Zippers and Turn Inside Out',
          paragraphs: [
            'Closing zippers and snaps prevents snagging on inner linings and protects neighboring fabrics during the wash cycle.',
          ],
        },
        {
          heading: '3. Skip High Iron Heat on Synthetic Shells',
          paragraphs: [
            'Windbreakers and water-resistant shells are heat-sensitive. Let them dry smoothly on a wide hanger instead.',
          ],
        },
      ],
      conclusion:
        'For specialty materials like leather or wool, check the care label and message our WhatsApp team before booking pickup.',
      ctaLabel: 'Ask via WhatsApp',
    },
  },
  {
    slug: 'cara-menjaga-pakaian-tetap-wangi-dan-bersih',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-20',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'clayFoldedDelivery',
    imageUrlPath: '/src/assets/images/clay_folded_delivery_1797672676681.webp',
    imageWidth: 1200,
    imageHeight: 896,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika'],
    relatedSlugs: ['tips-mencuci-bed-cover-dan-sprei', 'cara-merawat-pakaian-agar-tidak-cepat-rusak'],
    id: {
      title: 'Cara Menjaga Pakaian Tetap Wangi dan Bersih Setelah Dilaundry',
      metaTitle: 'Cara Menjaga Pakaian Tetap Wangi | PickupMe Laundry',
      metaDescription:
        'Tips sederhana menyimpan pakaian hasil laundry agar tetap harum, segar, dan tidak mudah apek meski disimpan berhari-hari di lemari.',
      excerpt:
        'Cucian sudah wangi saat baru diantar? Jaga kesegarannya lebih lama dengan kebiasaan penyimpanan lemari yang tepat.',
      category: 'Tips Penyimpanan',
      readTimeLabel: '3 menit baca',
      imageAlt: 'Ilustrasi pakaian bersih terlipat rapi dalam kemasan laundry lavender PickupMe',
      intro: [
        'Pernah merasa pakaian sangat wangi saat baru diambil dari laundry, namun aromanya cepat hilang atau berubah apek beberapa hari kemudian? Penyebabnya sering kali ada pada cara penyimpanan di rumah.',
      ],
      sections: [
        {
          heading: '1. Segera Keluarkan dari Plastik Kemasan',
          paragraphs: [
            'Plastik melindungi cucian selama perjalanan pengantaran kurir, tetapi tidak ideal untuk penyimpanan jangka panjang karena menahan sisa kelembapan udara.',
          ],
        },
        {
          heading: '2. Pastikan Sirkulasi Udara Lemari Baik',
          paragraphs: [
            'Lemari yang terlalu penuh membuat pakaian sulit bernapas. Sisakan sedikit ruang antar tumpukan serta gunakan penyerap lembap bila ruangan cenderung dingin.',
          ],
        },
        {
          heading: '3. Pisahkan Pakaian Bersih dan Pakaian yang Sudah Dipakai',
          paragraphs: [
            'Menggantung jaket atau celana yang sudah dipakai di dalam lemari pakaian bersih membuat aroma segar cepat memudar.',
          ],
        },
      ],
      conclusion:
        'Dengan sirkulasi lemari yang baik dan penyimpanan tanpa plastik rapat, wangi segar pakaian bersih dari PickupMe Laundry bertahan lebih nyaman hingga saat dipakai.',
      ctaLabel: 'Pesan Laundry Sekarang',
    },
    en: {
      title: 'How to Keep Laundry Smelling Fresh After Delivery',
      metaTitle: 'Keep Clothes Smelling Fresh | PickupMe Laundry Malang',
      metaDescription:
        'Simple closet storage habits to preserve that clean, fresh laundry scent and prevent dampness or musty smells at home.',
      excerpt:
        'Keep the fresh-from-delivery feel longer by making three easy tweaks to how you unpack and store clean clothes.',
      category: 'Storage Tips',
      readTimeLabel: '3 min read',
      imageAlt: 'Illustration of neatly folded fresh laundry ready for delivery',
      intro: [
        'Clothes smell crisp right after delivery, yet poor home storage can dull that freshness within days.',
      ],
      sections: [
        {
          heading: '1. Unpack From Plastic Bags Promptly',
          paragraphs: [
            'Protective delivery wrapping keeps dust out during transit, but breathable closet storage is far better long term.',
          ],
        },
        {
          heading: '2. Allow Airflow Inside Your Wardrobe',
          paragraphs: [
            'Avoid overpacking shelves and consider a moisture absorber if your room feels cool or humid.',
          ],
        },
        {
          heading: '3. Keep Worn Items Separate From Clean Stacks',
          paragraphs: [
            'Never hang worn jackets directly next to freshly folded shirts—give worn garments their own hook or spot.',
          ],
        },
      ],
      conclusion:
        'Better storage helps every load from PickupMe Laundry stay fresh and ready to wear all week.',
      ctaLabel: 'Book Laundry Now',
    },
  },
  {
    slug: 'keuntungan-laundry-antar-jemput-malang',
    publishedAt: '2026-12-21',
    updatedAt: '2026-12-25',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'pickupLaundryBag',
    imageUrlPath: '/src/assets/images/pickup_laundry_bag_1797590618933.webp',
    imageWidth: 896,
    imageHeight: 1200,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika', 'bed-cover'],
    relatedSlugs: ['cara-menghitung-biaya-laundry', 'tips-memilih-jasa-laundry-di-malang'],
    id: {
      title: 'Keuntungan Menggunakan Laundry Antar Jemput di Malang Kota',
      metaTitle: 'Keuntungan Laundry Antar Jemput Malang | PickupMe Laundry',
      metaDescription:
        'Ketahui manfaat nyata menggunakan jasa laundry antar jemput di Malang Kota bagi mahasiswa, pekerja, dan keluarga sibuk.',
      excerpt:
        'Tidak sempat bolak-balik ke outlet saat kuliah, kerja, atau hujan di Malang? Simak lima keuntungan praktis memakai layanan laundry antar jemput.',
      category: 'Panduan Laundry',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Tas pakaian kotor siap dijemput layanan laundry antar jemput Malang Kota',
      intro: [
        'Aktivitas kuliah, pekerjaan, hingga urusan rumah tangga sering membuat cucian menumpuk di akhir pekan. Di tengah cuaca Malang yang kerap hujan pada sore hari, membawa tumpukan pakaian atau bed cover ke outlet laundry pun jadi merepotkan.',
        'Layanan laundry antar jemput hadir sebagai solusi praktis agar Anda dapat menyelesaikan kebutuhan cuci pakaian dari rumah, kos, atau apartemen di Malang Kota.',
      ],
      sections: [
        {
          heading: '1. Hemat Waktu dan Tenaga di Tengah Jadwal Padat',
          paragraphs: [
            'Anda tidak perlu meluangkan waktu khusus untuk berkendara bolak-balik mengantar dan mengambil cucian. Cukup jadwalkan penjemputan melalui WhatsApp, lalu kurir menjemput langsung di lokasi yang disepakati.',
          ],
        },
        {
          heading: '2. Lebih Praktis Saat Musim Hujan dan untuk Barang Besar',
          paragraphs: [
            'Membawa bed cover atau dua hingga tiga tas cucian saat hujan tentu tidak nyaman. Layanan pickup & delivery memudahkan penanganan barang berukuran besar seperti bed cover dan sprei tanpa perlu repot membawa sendiri.',
          ],
        },
        {
          heading: '3. Pencatatan Serah Terima yang Jelas',
          paragraphs: [
            'Setiap pesanan dicatat menggunakan checklist saat penjemputan sehingga jumlah item, layanan yang dipilih, serta catatan khusus seperti pakaian berisiko luntur terdokumentasi sejak awal.',
          ],
        },
        {
          heading: '4. Biaya Antar Jemput Tetap untuk Area Malang Kota',
          paragraphs: [
            'Di PickupMe Laundry, biaya pickup & delivery pulang-pergi bersifat tetap Rp10.000 per transaksi ditambah biaya layanan Rp2.500 (total Rp12.500) untuk lima kecamatan Malang Kota: Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang.',
          ],
        },
      ],
      conclusion:
        'Dengan jadwal terencana dan biaya antar jemput tetap, rutinitas mencuci di Malang Kota menjadi lebih ringan dan efisien.',
      ctaLabel: 'Pesan Laundry Antar Jemput',
    },
    en: {
      title: 'Benefits of Using Doorstep Laundry Pickup & Delivery in Malang City',
      metaTitle: 'Benefits of Laundry Pickup & Delivery Malang | PickupMe',
      metaDescription:
        'Discover how doorstep laundry pickup and delivery in Malang City saves time for students, busy professionals, and families.',
      excerpt:
        'Too busy to carry heavy laundry bags across town? Here are the practical benefits of scheduled doorstep pickup and delivery in Malang City.',
      category: 'Laundry Guide',
      readTimeLabel: '4 min read',
      imageAlt: 'Laundry bag prepared for doorstep pickup and delivery in Malang City',
      intro: [
        'Between classes, office hours, and rainy afternoons in Malang, hauling laundry bags to an outlet can easily eat up your weekend.',
        'Doorstep pickup and delivery lets you handle everyday clothes, bed covers, and bedsheets straight from your home or boarding house in Malang City.',
      ],
      sections: [
        {
          heading: '1. Save Time on Busy Days',
          paragraphs: [
            'Skip the back-and-forth trips. Book a pickup slot via WhatsApp and let our courier collect and return your garments right to your door.',
          ],
        },
        {
          heading: '2. Effortless for Rainy Days and Bulky Bedding',
          paragraphs: [
            'Thick bed covers and multi-bag weekly loads are far easier to send out via scheduled courier rather than carrying them on a motorbike.',
          ],
        },
        {
          heading: '3. Documented Handover Checklist',
          paragraphs: [
            'Item counts, selected service types, and color-bleeding notes are recorded at pickup so every order stays accurate.',
          ],
        },
        {
          heading: '4. Flat Round-Trip Delivery Across Malang City',
          paragraphs: [
            'PickupMe Laundry charges a flat Rp10.000 round-trip pickup & delivery fee plus a Rp2.500 service fee (Rp12.500 total) across Klojen, Blimbing, Lowokwaru, Sukun, and Kedungkandang.',
          ],
        },
      ],
      conclusion:
        'With predictable pickup slots and flat citywide fees, keeping laundry fresh in Malang City takes only a minute to arrange.',
      ctaLabel: 'Book Pickup & Delivery',
    },
  },
  {
    slug: 'cara-menghitung-biaya-laundry',
    publishedAt: '2026-12-23',
    updatedAt: '2026-12-25',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'clayWashingMachine',
    imageUrlPath: '/src/assets/images/clay_washing_machine_1797672674520.webp',
    imageWidth: 1024,
    imageHeight: 1024,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika', 'bed-cover', 'sprei'],
    relatedSlugs: ['perbedaan-laundry-kiloan-dan-cuci-setrika', 'keuntungan-laundry-antar-jemput-malang'],
    id: {
      title: 'Cara Menghitung Biaya Laundry Antar Jemput Agar Tidak Salah Estimasi',
      metaTitle: 'Cara Menghitung Biaya Laundry Malang | PickupMe Laundry',
      metaDescription:
        'Panduan praktis rumus menghitung biaya laundry kiloan, cuci setrika, bed cover, dan sprei lengkap dengan contoh perhitungan tarif PickupMe Laundry Malang.',
      excerpt:
        'Ingin tahu perkiraan total sebelum kurir datang? Pelajari rumus hitung biaya laundry berdasarkan berat, item, dan tarif antar jemput tetap.',
      category: 'Panduan Harga',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Ilustrasi mesin cuci bersih untuk simulasi perhitungan biaya laundry kiloan',
      intro: [
        'Menghitung perkiraan biaya laundry sejak awal membantu Anda mengatur pengeluaran bulanan dan memilih paket layanan yang paling sesuai kebutuhan.',
        'Prinsipnya sederhana: kalikan berat atau jumlah item dengan tarif layanan, lalu tambahkan biaya antar jemput PP dan biaya layanan per transaksi.',
      ],
      sections: [
        {
          heading: 'Rumus Dasar Perhitungan Biaya Laundry',
          paragraphs: [
            'Total Estimasi = (Berat/Jumlah × Tarif Layanan) + Pickup & Delivery PP Rp10.000 + Biaya Layanan Rp2.500.',
          ],
          bullets: [
            'Laundry Kiloan: Rp8.000/kg',
            'Cuci & Setrika: Rp11.000/kg',
            'Setrika Saja: Rp8.000/kg',
            'Sprei: Rp25.000/item',
            'Bed Cover: Rp37.000/item',
          ],
        },
        {
          heading: 'Contoh Perhitungan Nyata',
          paragraphs: [
            'Berikut tiga contoh perhitungan agar Anda mudah membayangkan total biaya akhir:',
          ],
          bullets: [
            'Laundry Kiloan 5 kg: (5 × Rp8.000) + Rp10.000 + Rp2.500 = Rp40.000 + Rp12.500 = Rp52.500.',
            'Cuci & Setrika 4 kg: (4 × Rp11.000) + Rp10.000 + Rp2.500 = Rp44.000 + Rp12.500 = Rp56.500.',
            '1 Bed Cover + 1 Sprei: Rp37.000 + Rp25.000 + Rp10.000 + Rp2.500 = Rp74.500.',
          ],
        },
        {
          heading: 'Perhatikan Ketentuan Berat Akhir',
          paragraphs: [
            'Untuk layanan per kilogram, nominal pada saat pemesanan adalah estimasi awal. Berat akhir dan tagihan final selalu mengikuti hasil penimbangan resmi setelah pakaian diterima tim PickupMe Laundry.',
          ],
        },
      ],
      conclusion:
        'Agar lebih hemat biaya antar jemput, Anda bisa mengumpulkan cucian mingguan atau menggabungkan pakaian harian dengan sprei dalam satu transaksi pickup. Cek rinciannya di halaman Harga dan kalkulator pemesanan.',
      ctaLabel: 'Hitung Estimasi Sekarang',
    },
    en: {
      title: 'How to Calculate Laundry Pickup & Delivery Costs Accurately',
      metaTitle: 'How to Calculate Laundry Costs in Malang | PickupMe',
      metaDescription:
        'Simple formula and real examples to estimate laundry by weight, wash and iron, bed cover, and bedsheet pricing in Malang City.',
      excerpt:
        'Want to know your expected bill before pickup? Learn the exact cost formula combining service rates, flat delivery, and service fees.',
      category: 'Pricing Guide',
      readTimeLabel: '4 min read',
      imageAlt: 'Clean washing machine illustration representing transparent laundry pricing',
      intro: [
        'Estimating your laundry cost ahead of time makes monthly budgeting easier and helps you pick the right service tier.',
        'The formula is straightforward: multiply weight or item count by the service rate, then add the flat round-trip pickup fee and per-order service fee.',
      ],
      sections: [
        {
          heading: 'Basic Laundry Cost Formula',
          paragraphs: [
            'Estimated Total = (Weight/Items × Service Rate) + Round-Trip Pickup & Delivery Rp10.000 + Service Fee Rp2.500.',
          ],
          bullets: [
            'Laundry by Weight: Rp8.000/kg',
            'Wash & Iron: Rp11.000/kg',
            'Ironing Only: Rp8.000/kg',
            'Bedsheets: Rp25.000/item',
            'Bed Cover: Rp37.000/item',
          ],
        },
        {
          heading: 'Real Calculation Examples',
          paragraphs: [
            'Here are three transparent examples using official PickupMe Laundry rates:',
          ],
          bullets: [
            'Laundry by Weight 5 kg: (5 × Rp8.000) + Rp10.000 + Rp2.500 = Rp52.500.',
            'Wash & Iron 4 kg: (4 × Rp11.000) + Rp10.000 + Rp2.500 = Rp56.500.',
            '1 Bed Cover + 1 Bedsheet: Rp37.000 + Rp25.000 + Rp10.000 + Rp2.500 = Rp74.500.',
          ],
        },
        {
          heading: 'About Final Weighed Totals',
          paragraphs: [
            'Booking totals for per-kg services are initial estimates. Your final invoice always reflects the verified official scale weight after collection.',
          ],
        },
      ],
      conclusion:
        'Combining weekly laundry or bedding into a single pickup helps stretch your flat Rp10.000 round-trip delivery fee further.',
      ctaLabel: 'Estimate Your Cost',
    },
  },
  {
    slug: 'tips-merawat-pakaian-mahasiswa-malang',
    publishedAt: '2026-12-25',
    updatedAt: '2026-12-25',
    authorName: 'Tim PickupMe Laundry',
    imageKey: 'heroFoldedLaundry',
    imageUrlPath: '/src/assets/images/hero_folded_laundry_1797590617631.webp',
    imageWidth: 1200,
    imageHeight: 896,
    relatedServiceIds: ['laundry-kiloan', 'cuci-dan-setrika'],
    relatedSlugs: ['cara-menghitung-biaya-laundry', 'keuntungan-laundry-antar-jemput-malang'],
    id: {
      title: 'Tips Merawat Pakaian untuk Mahasiswa di Malang Agar Hemat dan Tetap Rapi',
      metaTitle: 'Tips Merawat Pakaian Mahasiswa Malang | PickupMe Laundry',
      metaDescription:
        'Panduan praktis mahasiswa kos di Malang Kota mengatur jadwal laundry mingguan, memisahkan baju luntur, dan menjaga pakaian tetap wangi saat musim hujan.',
      excerpt:
        'Hidup di kos dengan jadwal kuliah padat dan cuaca Malang yang lembap? Terapkan kebiasaan laundry sederhana ini agar baju awet dan pengeluaran terkendali.',
      category: 'Tips Mahasiswa',
      readTimeLabel: '4 menit baca',
      imageAlt: 'Tumpukan pakaian kuliah dan kaos harian terlipat rapi untuk mahasiswa Malang',
      intro: [
        'Bagi mahasiswa yang tinggal di kos sekitar Lowokwaru, Klojen, atau Blimbing, urusan mencuci dan menjemur pakaian sering terkendala ruang jemur terbatas, jadwal kuliah padat, serta hujan sore hari.',
        'Dengan sedikit strategi, pakaian harian maupun baju presentasi dapat selalu rapi tanpa menguras waktu dan uang saku.',
      ],
      sections: [
        {
          heading: '1. Jadwalkan Laundry Rutin Seminggu Sekali',
          paragraphs: [
            'Mengirim cucian terlalu sedikit berkali-kali membuat biaya antar jemput kurang efisien. Kumpulkan cucian selama 5 hingga 7 hari untuk sekali penjemputan agar lebih hemat dan teratur.',
          ],
        },
        {
          heading: '2. Pisahkan Kemeja Kuliah dan Pakaian Santai',
          paragraphs: [
            'Kaos kos, celana rumah, dan handuk cukup memakai layanan Laundry Kiloan (Rp8.000/kg). Untuk kemeja presentasi, jas almamater berbahan ringan, atau pakaian rapi, pilih layanan Cuci & Setrika (Rp11.000/kg).',
          ],
        },
        {
          heading: '3. Jangan Menumpuk Pakaian Lembap di Keranjang',
          paragraphs: [
            'Kaos olahraga atau jaket yang basah terkena hujan sebaiknya diangin-anginkan dulu sebelum dimasukkan ke kantong laundry. Ini mencegah bau apek dan bintik jamur pada serat kain.',
          ],
        },
        {
          heading: '4. Tandai Baju Baru atau Mudah Luntur',
          paragraphs: [
            'Sebelum menyerahkan tas laundry kepada kurir, pisahkan baju baru berwarna gelap atau merah pekat dalam plastik tersendiri dan sampaikan saat pencatatan checklist.',
          ],
        },
      ],
      conclusion:
        'Dengan ritme laundry mingguan yang terencana, mahasiswa di Malang Kota dapat fokus pada kuliah dan kegiatan kampus tanpa khawatir kehabisan baju bersih.',
      ctaLabel: 'Pesan Laundry Kiloan Sekarang',
    },
    en: {
      title: 'Practical Laundry Tips for University Students in Malang City',
      metaTitle: 'Laundry Tips for Students in Malang | PickupMe Laundry',
      metaDescription:
        'Easy habits for students living in Malang boarding houses to budget weekly laundry, prevent mildew during rainy months, and keep campus outfits crisp.',
      excerpt:
        'Tight dorm drying space and busy class schedules? Use these simple weekly laundry habits to save money and keep clothes fresh in Malang.',
      category: 'Student Tips',
      readTimeLabel: '4 min read',
      imageAlt: 'Neatly folded everyday campus wear prepared for students in Malang',
      intro: [
        'For university students living across Lowokwaru, Klojen, or Blimbing, small drying racks, packed schedules, and rainy afternoons make laundry a weekly hurdle.',
        'A few simple routines keep outfits neat and laundry budgets predictable.',
      ],
      sections: [
        {
          heading: '1. Batch Laundry Once a Week',
          paragraphs: [
            'Sending small loads repeatedly wastes delivery fees. Gather 5 to 7 days of clothes into one weekly pickup to get the best value from the flat Rp10.000 round-trip fee.',
          ],
        },
        {
          heading: '2. Match Services to Garment Types',
          paragraphs: [
            'Everyday tees and loungewear fit Laundry by Weight (Rp8.000/kg), while presentation shirts and campus outfits shine with Wash & Iron (Rp11.000/kg).',
          ],
        },
        {
          heading: '3. Air Out Damp Clothes Before Bagging',
          paragraphs: [
            'Never toss rain-soaked jackets or sweaty gym shirts straight into a closed laundry bag. Let them air dry first to stop musty odors.',
          ],
        },
        {
          heading: '4. Flag New Dark Items',
          paragraphs: [
            'Put new denim or deep-dyed shirts in a separate pouch and mention them on the courier handover checklist.',
          ],
        },
      ],
      conclusion:
        'A predictable weekly pickup keeps Malang students focused on classes instead of chores.',
      ctaLabel: 'Book Laundry by Weight',
    },
  },
];

export function findBlogArticleBySlug(slug: string): BlogArticle | undefined {
  const cleaned = slug.trim().toLowerCase();
  return BLOG_ARTICLES.find((article) => article.slug === cleaned);
}

export function getBlogPath(slug: string): string {
  return `/blog/${slug}`;
}
