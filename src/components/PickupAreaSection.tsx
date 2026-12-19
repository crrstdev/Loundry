import { useState } from 'react';
import {
  CalendarClock,
  ExternalLink,
  MapPin,
  MessageSquareText,
  Navigation,
  PhoneCall,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { MALANG_KOTA_DISTRICTS, MalangKotaDistrict } from '../utils/areaValidation';
import { RevealOnScroll } from './RevealOnScroll';

const DISTRICT_BOUNDS: Record<MalangKotaDistrict, { bbox: string; marker: string; areaNote: string }> = {
  Klojen: {
    bbox: '112.6050,-7.9920,112.6520,-7.9550',
    marker: '-7.9775,112.6285',
    areaNote: 'Ijen, Rampal Celaket, Kauman, Kasin, Oro-Oro Dowo',
  },
  Blimbing: {
    bbox: '112.6250,-7.9750,112.6750,-7.9250',
    marker: '-7.9435,112.6500',
    areaNote: 'Arjosari, Purwantoro, Pandanwangi, Bunulrejo, Polowijen',
  },
  Lowokwaru: {
    bbox: '112.5900,-7.9680,112.6480,-7.9200',
    marker: '-7.9465,112.6175',
    areaNote: 'Soekarno-Hatta, Dinoyo, Sumbersari, Mojolangu, Merjosari',
  },
  Sukun: {
    bbox: '112.5900,-8.0250,112.6400,-7.9750',
    marker: '-7.9985,112.6160',
    areaNote: 'Bandungrejosari, Karangbesuki, Pisangcandi, Bandulan, Gadang',
  },
  Kedungkandang: {
    bbox: '112.6350,-8.0320,112.6880,-7.9650',
    marker: '-7.9885,112.6590',
    areaNote: 'Sawojajar, Madyopuro, Buring, Lesanpuro, Arjowinangun',
  },
};

const INFO_ITEMS = [
  { label: 'Pickup address', desc: 'Alamat lengkap rumah, kos, atau kantor di Malang Kota.', icon: MapPin },
  { label: 'Delivery address', desc: 'Bisa sama atau berbeda selama tetap di area Malang Kota.', icon: Navigation },
  { label: 'Pickup schedule', desc: 'Pilih slot pagi, siang, atau sore sesuai waktumu.', icon: CalendarClock },
  { label: 'Customer contact', desc: 'Nomor WhatsApp aktif untuk konfirmasi kurir.', icon: PhoneCall },
  { label: 'Special instructions', desc: 'Catatan pemisahan baju, parfum, atau patokan lokasi.', icon: MessageSquareText },
];

export function PickupAreaSection() {
  const [activeDistrict, setActiveDistrict] = useState<MalangKotaDistrict | 'ALL'>('ALL');

  const mapSrc =
    activeDistrict === 'ALL'
      ? siteConfig.location.openStreetMapEmbedUrl
      : `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
          DISTRICT_BOUNDS[activeDistrict].bbox
        )}&layer=mapnik&marker=${encodeURIComponent(DISTRICT_BOUNDS[activeDistrict].marker)}`;

  return (
    <section id="pickup-area" className="bg-[#F7F6F8] py-20 lg:py-24 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Info Column */}
          <RevealOnScroll className="lg:col-span-5">
            <p className="text-xs font-bold tracking-wide text-[#5C3D68]">
              Malang Kota saja · 5 Kecamatan
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-[#32143F]">
              Your laundry pickup, made easy.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5C3D68]">
              We come to your doorstep. Enjoy hassle-free laundry service throughout Malang City.
            </p>

            <div className="mt-6 space-y-3.5">
              {INFO_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#32143F] shadow-sm">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#32143F]">{item.label}</p>
                      <p className="text-xs text-[#5C3D68]">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 rounded-2xl bg-[#FFC3A5]/35 border border-[#FFC3A5] p-4 text-xs leading-relaxed text-[#32143F]">
              <strong>Area layanan terbatas:</strong> Saat ini kami hanya menerima pemesanan otomatis
              untuk wilayah <strong>Malang Kota</strong> (tidak melayani Kota Batu atau Kabupaten Malang).
            </div>
          </RevealOnScroll>

          {/* Right OpenStreetMap Panel */}
          <RevealOnScroll className="lg:col-span-7" delayMs={100}>
            <div className="rounded-[32px] bg-white p-4 sm:p-5 shadow-[0_18px_48px_rgba(50,20,63,0.06)]">
              {/* Interactive District Filter Tabs */}
              <div
                className="mb-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1"
                role="group"
                aria-label="Pilih kecamatan Malang Kota"
              >
                <button
                  type="button"
                  onClick={() => setActiveDistrict('ALL')}
                  aria-pressed={activeDistrict === 'ALL'}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    activeDistrict === 'ALL'
                      ? 'bg-[#32143F] text-white'
                      : 'bg-[#F7F6F8] text-[#32143F] hover:bg-[#EFE8FC]'
                  }`}
                >
                  Semua
                </button>
                {MALANG_KOTA_DISTRICTS.map((district) => (
                  <button
                    key={district}
                    type="button"
                    onClick={() => setActiveDistrict(district)}
                    aria-pressed={activeDistrict === district}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      activeDistrict === district
                        ? 'bg-[#32143F] text-white'
                        : 'bg-[#F7F6F8] text-[#32143F] hover:bg-[#EFE8FC]'
                    }`}
                  >
                    {district}
                  </button>
                ))}
              </div>

              {/* Real OpenStreetMap Embed */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#EFE8FC]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 text-center px-6 text-[#5C3D68]"
                >
                  <MapPin className="h-6 w-6 text-[#32143F]/45" />
                  <p className="text-xs font-semibold">
                    Memuat peta interaktif OpenStreetMap Malang Kota…
                  </p>
                </div>
                <iframe
                  title={`Peta wilayah layanan PickupMe Laundry - ${
                    activeDistrict === 'ALL' ? 'Malang Kota' : `Kecamatan ${activeDistrict}`
                  }`}
                  src={mapSrc}
                  loading="lazy"
                  className="relative z-10 h-full w-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-1 text-xs text-[#5C3D68]">
                <p>
                  {activeDistrict === 'ALL' ? (
                    <span>Mencakup: {MALANG_KOTA_DISTRICTS.join(', ')} · Malang Kota.</span>
                  ) : (
                    <span>
                      <strong className="text-[#32143F]">Kec. {activeDistrict}:</strong>{' '}
                      {DISTRICT_BOUNDS[activeDistrict].areaNote}
                    </span>
                  )}
                </p>
                <a
                  href={siteConfig.location.openStreetMapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#32143F] hover:underline whitespace-nowrap"
                >
                  <span>Buka OpenStreetMap</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
