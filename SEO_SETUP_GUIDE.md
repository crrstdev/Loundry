# Panduan Setup SEO Manual – PickupMe Laundry

Dokumen ini berisi langkah-langkah manual yang **harus dilakukan oleh pemilik website** untuk mengaktifkan verifikasi Google Search Console, pemantauan indeks, Google Business Profile (Google Maps), dan Google Analytics 4 (opsional) pada domain **https://pickupmelaundry.my.id**.

---

## 1. Verifikasi Google Search Console (GSC)

1. Buka [Google Search Console](https://search.google.com/search-console).
2. Pilih salah satu jenis properti:
   - **Domain** (disarankan): `pickupmelaundry.my.id` — verifikasi menggunakan **DNS TXT record** di panel domain/Cloudflare/registrar Anda.
   - **URL Prefix**: `https://pickupmelaundry.my.id` — verifikasi dapat menggunakan:
     - **Meta tag HTML**: salin nilai `content="..."` dari GSC lalu set environment variable `GOOGLE_SITE_VERIFICATION` di server/hosting Anda (jangan tulis kode palsu).
     - **File HTML**: unggah file verifikasi GSC ke folder `public/` lalu deploy ulang.
3. Klik **Verify** di Google Search Console hingga status terverifikasi.

---

## 2. Kirim Sitemap XML ke Google Search Console

1. Di panel kiri GSC, buka **Sitemaps**.
2. Masukkan:
   - `sitemap.xml` (sitemap index otomatis yang mengarah ke `sitemap-pages.xml` dan `sitemap-blog.xml`).
3. Klik **Submit**.
4. Pastikan status terbaca **Success** dan jumlah URL sesuai dengan halaman publik + artikel blog yang aktif.

Sitemap yang tersedia:
- `https://pickupmelaundry.my.id/sitemap.xml`
- `https://pickupmelaundry.my.id/sitemap-pages.xml`
- `https://pickupmelaundry.my.id/sitemap-blog.xml`
- `https://pickupmelaundry.my.id/robots.txt`

---

## 3. URL Inspection & Pemantauan Indeksasi

1. Di GSC, gunakan kolom **Inspect any URL** untuk memeriksa halaman utama:
   - `https://pickupmelaundry.my.id/`
   - `https://pickupmelaundry.my.id/layanan`
   - `https://pickupmelaundry.my.id/laundry-kiloan`
   - `https://pickupmelaundry.my.id/cuci-setrika`
   - `https://pickupmelaundry.my.id/laundry-bed-cover-sprei`
   - `https://pickupmelaundry.my.id/harga`
   - `https://pickupmelaundry.my.id/tentang-kami`
   - `https://pickupmelaundry.my.id/kontak`
   - `https://pickupmelaundry.my.id/blog`
2. Jika halaman belum terindeks, klik **Request Indexing**.
3. Pantau secara berkala menu:
   - **Pages (Page Indexing)** — pastikan tidak ada halaman publik yang masuk *Excluded by noindex*, *Soft 404*, atau *Server error (5xx)*.
   - **Performance (Search Results)** — validasi kata kunci aktual dan volume klik/impresi nyata (bisa dilengkapi riset di Google Keyword Planner).
   - **Security & Manual Actions** — pastikan berstatus *No issues detected*.
   - **Core Web Vitals** — pantau LCP (≤ 2.5s), INP (≤ 200ms), CLS (≤ 0.1).

---

## 4. Setup Google Business Profile (Google Maps)

Agar PickupMe Laundry muncul di pencarian lokal **Malang Kota**:
1. Buka [Google Business Profile](https://business.google.com).
2. Gunakan data konsisten dengan website:
   - **Nama bisnis**: `PickupMe Laundry`
   - **Kategori utama**: `Laundry service` / `Layanan laundry`
   - **Mode lokasi**: jika tidak ada outlet walk-in publik, pilih **Service-Area Business (SAB)** agar alamat pribadi tidak ditampilkan ke publik.
   - **Wilayah layanan**: `Malang Kota, Jawa Timur` (Klojen, Blimbing, Lowokwaru, Sukun, Kedungkandang).
   - **Nomor telepon / WhatsApp**: `+62 812-9996-1712`
   - **Website**: `https://pickupmelaundry.my.id/`
   - **Jam operasional**: isi sesuai jam operasional resmi yang Anda tetapkan (tidak diasumsikan otomatis di structured data website).
3. Selesaikan verifikasi resmi Google dan tambahkan foto asli proses antar-jemput, kemasan rapi, serta tim kurir.
4. Setelah URL resmi Google Business Profile aktif, Anda dapat menambahkannya ke field `googleBusinessProfileUrl` di `src/config/seoConfig.ts` agar otomatis masuk ke `sameAs` JSON-LD.

---

## 5. Google Analytics 4 (Opsional)

Website sudah memiliki integrasi GA4 yang **hanya aktif** jika `VITE_GA_MEASUREMENT_ID` diisi (format `G-XXXXXXXXXX`).
- Tambahkan di environment variable build/hosting: `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`.
- Tidak ada data pribadi (nama, nomor HP pelanggan, alamat, atau isi pesan WhatsApp) yang dikirim ke GA4.
- Event aman yang dicatat: `page_view`, `whatsapp_click`, `booking_click`, `pricing_view`, `article_read`.

---

## 6. Pengalihan Domain & HTTPS di Hosting / Reverse Proxy

Pastikan pada reverse proxy / Cloudflare / hosting produksi Anda:
- Semua request `http://` dialihkan **301** ke `https://pickupmelaundry.my.id`.
- `www.pickupmelaundry.my.id` dialihkan **301** ke `https://pickupmelaundry.my.id` (sudah juga ditangani oleh Express server di `server.ts`).
- Kompresi Gzip/Brotli diaktifkan untuk aset HTML, CSS, JS, dan XML.
