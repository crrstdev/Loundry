import { ArrowRight, CheckCircle2, HeartHandshake, Sparkles, Target } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { OptimizedImage } from '../components/OptimizedImage';
import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';

interface AboutUsPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function AboutUsPage({ onNavigate }: AboutUsPageProps) {
  return (
    <div className="bg-white">
      {/* Intro Banner */}
      <section className="bg-[#FFF8F1] py-14 lg:py-20 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#247B7A]">
              {siteConfig.brandName} · {siteConfig.serviceAreaLabel}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950">
              About PickupMe Laundry
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-700">
              PickupMe Laundry hadir untuk memberikan pengalaman mencuci pakaian yang lebih praktis
              bagi masyarakat Malang Kota. Kami memahami bahwa kesibukan sehari-hari membuat waktu
              menjadi sangat berharga. Karena itu, kami menghadirkan layanan laundry dengan sistem
              pickup dan delivery yang memudahkan pelanggan.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story + Facility Photo */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 overflow-hidden rounded-3xl shadow-sm bg-slate-100 aspect-[16/9]">
            <OptimizedImage
              asset={mediaAssets.facilityMachines}
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Our Story
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Berawal dari kebutuhan mahasiswa, pekerja, dan keluarga di Malang Kota yang ingin
              menjaga pakaian tetap bersih tanpa menghabiskan akhir pekan untuk mencuci dan
              mengantri di outlet, PickupMe Laundry membangun alur antar-jemput yang terstruktur.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Setiap pesanan dicatat rapi sejak penjemputan oleh kurir hingga pengemasan kembali,
              sehingga pelanggan selalu mendapatkan kejelasan estimasi dan hasil cucian yang segar.
            </p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Commitment */}
      <section className="bg-[#78D5D4]/20 py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="rounded-3xl bg-white p-7 shadow-sm border border-slate-100">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#78D5D4]/30 text-[#247B7A]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-950">Our Mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Memberikan layanan laundry praktis, bersih, dan terpercaya bagi warga Malang Kota
                melalui proses pencucian higienis dan kurir antar-jemput yang ramah.
              </p>
            </article>

            <article className="rounded-3xl bg-white p-7 shadow-sm border border-slate-100">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF9B88]/30 text-[#D95E48]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-950">Our Vision</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Menjadi layanan laundry antar-jemput pilihan masyarakat Malang Kota yang dikenal
                karena ketepatan waktu, kerapian hasil, dan kemudahan pemesanan.
              </p>
            </article>

            <article className="rounded-3xl bg-white p-7 shadow-sm border border-slate-100">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#78D5D4]/30 text-[#247B7A]">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-950">Our Commitment</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Menjaga kualitas pencucian, ketepatan waktu, dan kepuasan pelanggan pada setiap
                tahap penanganan pakaian.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Operational Team + CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              Tim Operasional &amp; Kurir Khusus Malang Kota
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Tim kurir dan pencucian kami fokus beroperasi di lima kecamatan Malang Kota: Klojen,
              Blimbing, Lowokwaru, Sukun, dan Kedungkandang agar rute antar-jemput selalu efisien.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#247B7A]" aria-hidden="true" />
                <span>Pemisahan cucian per pelanggan untuk menjaga higienitas.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#247B7A]" aria-hidden="true" />
                <span>Konfirmasi jadwal jemput dan antar langsung melalui WhatsApp.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#247B7A]" aria-hidden="true" />
                <span>Kemasan rapi siap simpan saat pakaian kembali ke tangan Anda.</span>
              </li>
            </ul>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('/booking')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#FF9B88] px-7 py-3 text-sm font-bold text-slate-950 shadow-sm hover:bg-[#ff8a73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
              >
                <span>Schedule a Pickup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 overflow-hidden rounded-3xl shadow-sm bg-slate-100 aspect-[4/3]">
            <OptimizedImage
              asset={mediaAssets.courierTeam}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
