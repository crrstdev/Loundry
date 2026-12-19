import { ArrowUpRight, CheckCircle2, HeartHandshake, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { siteConfig } from '../config/siteConfig';

interface AboutUsPageProps {
  onNavigate: (path: AppRoute) => void;
}

const WHY_PICKUPME = [
  {
    title: 'Antar-Jemput Tanpa Ribet',
    desc: 'Tidak perlu antri atau terjebak macet. Kurir menjemput langsung dari depan pintu kos, rumah, atau kantor di Malang Kota.',
    icon: Sparkles,
  },
  {
    title: 'Pencucian Terpisah',
    desc: 'Setiap pesanan pelanggan diproses terpisah untuk menjaga kebersihan dan mencegah pakaian tertukar.',
    icon: ShieldCheck,
  },
  {
    title: 'Harga Transparan',
    desc: 'Gunakan kalkulator estimasi sebelum memesan, tanpa biaya langganan yang membingungkan.',
    icon: CheckCircle2,
  },
  {
    title: 'Layanan Responsif',
    desc: 'Konfirmasi jadwal dan update status pencucian langsung melalui WhatsApp resmi.',
    icon: HeartHandshake,
  },
];

export function AboutUsPage({ onNavigate }: AboutUsPageProps) {
  return (
    <div className="bg-white">
      {/* Editorial Lavender Header */}
      <section className="bg-[#DCCCF5] py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 animate-fade-up">
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
              About {siteConfig.brandName} · {siteConfig.serviceAreaLabel}
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.03] tracking-tight text-[#32143F]">
              More than laundry.
              <br />
              <span className="text-white">More time</span> for life.
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
              PickupMe Laundry hadir untuk memberikan kemudahan mencuci pakaian melalui layanan
              laundry antar-jemput yang praktis, bersih, dan terpercaya bagi masyarakat Malang Kota.
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-md overflow-hidden rounded-[32px] bg-[#F4F1FA] shadow-[0_24px_60px_rgba(50,20,63,0.12)] aspect-[4/3]">
              <OptimizedImage
                asset={mediaAssets.clayFoldedDelivery}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Story & Our Mission */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <RevealOnScroll className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-[32px] bg-[#F7F6F8] shadow-sm">
              <OptimizedImage
                asset={mediaAssets.facilityMachines}
                className="h-full w-full object-cover"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-6 space-y-6" delayMs={100}>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">Our Story</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#32143F]">
                Lahir dari rutinitas sibuk di Malang Kota.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5C3D68]">
                Kami melihat mahasiswa, pekerja, hingga keluarga muda di Malang Kota sering
                kehilangan waktu istirahat hanya untuk mengurus tumpukan cucian. PickupMe Laundry
                dibangun agar urusan laundry bisa selesai hanya dalam beberapa ketukan dari HP.
              </p>
            </div>

            <div className="rounded-3xl bg-[#F7F6F8] p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#32143F]">Our Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">
                Menyederhanakan rutinitas mencuci pakaian dengan sistem pickup &amp; delivery yang
                tepat waktu, standar pencucian higienis, dan pelayanan yang hangat serta transparan.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Why Choose PickupMe */}
      <section className="bg-[#FFC3A5] py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <RevealOnScroll className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#32143F]/80">
              Why Choose PickupMe
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
              Didesain untuk gaya hidup modern tanpa ribet.
            </h2>
          </RevealOnScroll>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_PICKUPME.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.title} delayMs={idx * 70}>
                  <article className="h-full rounded-3xl bg-white p-6 shadow-sm">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCCCF5] text-[#32143F]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-extrabold text-[#32143F]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C3D68]">{item.desc}</p>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Commitment + Courier Photo */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <RevealOnScroll className="lg:col-span-6 order-2 lg:order-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
              Our Commitment
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-[#32143F]">
              Pakaianmu dirawat seperti milik sendiri.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C3D68]">
              Kami berkomitmen menjaga kualitas hasil pencucian, ketepatan jadwal antar-jemput di
              lima kecamatan Malang Kota (Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang),
              serta kejelasan harga pada setiap pesanan.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/booking')}
              className="mt-7 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
            >
              <span>Book Your Pickup</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </RevealOnScroll>

          <RevealOnScroll className="lg:col-span-6 order-1 lg:order-2" delayMs={100}>
            <div className="aspect-[4/3] overflow-hidden rounded-[32px] bg-[#F7F6F8] shadow-sm">
              <OptimizedImage
                asset={mediaAssets.courierTeam}
                className="h-full w-full object-cover"
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
