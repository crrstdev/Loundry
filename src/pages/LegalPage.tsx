import { siteConfig } from '../config/siteConfig';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  if (mode === 'privacy') {
    return (
      <div className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            {siteConfig.brandName} · Wilayah Layanan {siteConfig.serviceAreaLabel}
          </p>

          <div className="mt-8 space-y-6 text-sm sm:text-base leading-relaxed text-slate-700">
            <section>
              <h2 className="font-display text-lg font-bold text-slate-950">
                1. Data yang Kami Kumpulkan
              </h2>
              <p className="mt-2">
                Saat Anda mengisi formulir penjemputan atau kontak, kami meminta nama lengkap, nomor
                WhatsApp, alamat penjemputan serta pengantaran di area Malang Kota, dan catatan
                pesanan agar kurir dapat memproses permintaan Anda.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-slate-950">
                2. Penggunaan Informasi
              </h2>
              <p className="mt-2">
                Data pemesanan dikirimkan langsung melalui tautan WhatsApp resmi atas persetujuan
                Anda untuk keperluan penjemputan, konfirmasi proses pencucian, dan pengantaran
                pakaian kembali ke alamat Anda.
              </p>
            </section>

            <section>
              <h2 className="font-display text-lg font-bold text-slate-950">
                3. Perlindungan Data Pelanggan
              </h2>
              <p className="mt-2">
                Kami tidak menjual atau membagikan informasi kontak maupun alamat pelanggan kepada
                pihak ketiga di luar keperluan operasional antar-jemput {siteConfig.brandName}.
              </p>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          {siteConfig.brandName} · Wilayah Layanan {siteConfig.serviceAreaLabel}
        </p>

        <div className="mt-8 space-y-6 text-sm sm:text-base leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-950">
              1. Cakupan Wilayah Layanan
            </h2>
            <p className="mt-2">
              {siteConfig.brandName} saat ini hanya melayani penjemputan dan pengantaran di wilayah
              administratif Malang Kota (Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang).
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-950">
              2. Konfirmasi Tarif &amp; Estimasi
            </h2>
            <p className="mt-2">
              Berat atau jumlah item final dikonfirmasi pada saat kurir menjemput pakaian atau
              melalui WhatsApp admin. Layanan Express Laundry mengikuti ketersediaan slot harian.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-950">
              3. Penanganan Pakaian Khusus
            </h2>
            <p className="mt-2">
              Pelanggan dimohon memeriksa saku pakaian sebelum diserahkan kepada kurir serta
              mencantumkan informasi bahan sensitif atau potensi luntur pada kolom catatan booking.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
