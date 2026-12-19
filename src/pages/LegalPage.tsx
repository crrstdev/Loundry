import { siteConfig } from '../config/siteConfig';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  return (
    <div className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
          {siteConfig.brandName} · {siteConfig.domain}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
          {mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        {mode === 'privacy' ? (
          <div className="mt-8 space-y-6 text-sm sm:text-base leading-relaxed text-[#5C3D68]">
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                1. Data yang Kami Kumpulkan
              </h2>
              <p className="mt-2">
                Saat Anda mengisi formulir booking atau kontak, kami hanya meminta data yang
                diperlukan untuk penjemputan dan pengantaran laundry di wilayah Malang Kota (nama,
                nomor WhatsApp, alamat, jadwal pickup, dan catatan pesanan).
              </p>
            </section>
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                2. Pengiriman via WhatsApp
              </h2>
              <p className="mt-2">
                Data formulir dirangkum secara otomatis untuk dikirimkan langsung melalui API
                WhatsApp resmi ke tim PickupMe Laundry atas persetujuan Anda.
              </p>
            </section>
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                3. Kerahasiaan Informasi
              </h2>
              <p className="mt-2">
                Kami tidak menjual atau membagikan data pribadi pelanggan kepada pihak ketiga di luar
                kebutuhan operasional antar-jemput {siteConfig.brandName}.
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-8 space-y-6 text-sm sm:text-base leading-relaxed text-[#5C3D68]">
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                1. Wilayah Layanan
              </h2>
              <p className="mt-2">
                {siteConfig.brandName} khusus melayani antar-jemput di wilayah Malang Kota
                (Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang).
              </p>
            </section>
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                2. Estimasi Harga &amp; Penimbangan
              </h2>
              <p className="mt-2">
                Nominal pada kalkulator adalah estimasi awal. Harga final dikonfirmasi kembali
                melalui WhatsApp setelah penimbangan aktual oleh tim operasional kami.
              </p>
            </section>
            <section>
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                3. Persiapan Sebelum Pickup
              </h2>
              <p className="mt-2">
                Mohon periksa saku pakaian sebelum diserahkan kepada kurir dan tulis catatan khusus
                untuk pakaian berwarna luntur atau bahan sensitif.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
