import { ArrowRight, Check, Clock, Info } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { OptimizedImage } from '../components/OptimizedImage';
import { ServiceIcon } from '../components/ServiceIcon';
import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';
import { formatServicePrice } from '../utils/whatsappBooking';

interface ServicesPageProps {
  onNavigate: (path: AppRoute, query?: string) => void;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  return (
    <div className="bg-white">
      {/* Page Hero */}
      <section className="bg-[#FFF8F1] py-14 lg:py-16 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#247B7A]">
              Layanan Antar-Jemput Malang Kota
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950">
              Layanan Laundry Lengkap untuk Kebutuhan Harian &amp; Khusus
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Seluruh layanan dikerjakan dengan standar kebersihan terjaga serta dijemput dan
              diantar langsung ke alamat Anda di wilayah {siteConfig.serviceAreaLabel}.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-sm bg-slate-100">
              <OptimizedImage
                asset={mediaAssets.beddingLinen}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Service Catalog */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-10 flex items-start gap-3 rounded-2xl bg-[#78D5D4]/20 p-4 sm:p-5 text-sm text-slate-900">
            <Info className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
            <p>
              Untuk layanan yang menampilkan label <strong>Hubungi Kami</strong>, tarif final
              dikonfirmasi oleh tim PickupMe Laundry melalui WhatsApp berdasarkan berat atau jenis
              bahan pakaian Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {siteConfig.services.map((service) => {
              const priceText = formatServicePrice(service);
              return (
                <article
                  key={service.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#78D5D4]/25 text-[#247B7A]">
                        <ServiceIcon icon={service.icon} className="h-6 w-6" />
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">
                          Tarif per {service.unitLabel}
                        </p>
                        <p className="font-display text-lg font-bold text-slate-950 tabular-nums">
                          {priceText}
                        </p>
                      </div>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-slate-950">
                      {service.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.fullDescription}
                    </p>

                    <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#247B7A]">
                      <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Estimasi pengerjaan: {service.turnaroundEstimate}</span>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Persyaratan &amp; Ketentuan Layanan
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
                        {service.requirements.map((req) => (
                          <li key={req} className="flex items-start gap-2">
                            <Check
                              className="h-4 w-4 shrink-0 text-[#247B7A] mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('/booking', `service=${service.id}`)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FF9B88] px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-[#ff8a73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                    >
                      <span>Booking Now</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
