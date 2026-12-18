import { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  MapPin,
  PhoneCall,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
  Wallet,
} from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { OptimizedImage } from '../components/OptimizedImage';
import { ServiceIcon } from '../components/ServiceIcon';
import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';

interface HomePageProps {
  onNavigate: (path: AppRoute, query?: string) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    stepNumber: 1,
    title: '1. You Schedule',
    description: 'Pelanggan memilih layanan dan menjadwalkan penjemputan sesuai waktu yang diinginkan.',
    icon: CalendarCheck,
  },
  {
    stepNumber: 2,
    title: '2. We Pick Up',
    description: 'Kurir PickupMe menjemput pakaian langsung di alamat pelanggan area Malang Kota.',
    icon: Truck,
  },
  {
    stepNumber: 3,
    title: '3. We Clean',
    description: 'Pakaian diproses higienis sesuai layanan yang dipilih dengan kontrol kualitas.',
    icon: Sparkles,
  },
  {
    stepNumber: 4,
    title: '4. We Deliver',
    description: 'Laundry bersih, rapi, dan siap pakai diantarkan kembali ke alamat pelanggan.',
    icon: Check,
  },
];

const WHY_CHOOSE_US = [
  {
    title: 'Timely Turnaround',
    description: 'Proses laundry sesuai estimasi agar pakaian kembali tepat waktu.',
    icon: Clock,
  },
  {
    title: 'Affordable Pricing',
    description: 'Harga kompetitif dan transparan sesuai jenis layanan yang dipilih.',
    icon: Wallet,
  },
  {
    title: 'Quality Cleaning',
    description: 'Penanganan pakaian dengan standar kebersihan yang terjaga.',
    icon: ShieldCheck,
  },
  {
    title: 'Pickup & Delivery',
    description: 'Antar-jemput praktis langsung dari rumah, kos, atau kantor di Malang Kota.',
    icon: Truck,
  },
  {
    title: 'Customer Support',
    description: 'Bantuan pelanggan yang responsif melalui WhatsApp resmi kami.',
    icon: Headphones,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const testimonials = siteConfig.demoTestimonials;
  const activeTestimonial = testimonials[testimonialIndex];

  const handlePrevTestimonial = () => {
    setTestimonialIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNextTestimonial = () => {
    setTestimonialIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <div>
      {/* 1. Editorial Two-Column Hero Section */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            {/* Left Column: Value Proposition + CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-2 text-xs font-semibold tracking-wide text-[#247B7A]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{siteConfig.heroBadgeText}</span>
                </span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="text-slate-600">{siteConfig.tagline}</span>
              </div>

              <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.12] tracking-tight text-slate-950">
                Your Laundry, Our Priority.
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">
                Tak perlu repot keluar rumah. PickupMe Laundry siap menjemput, mencuci, dan
                mengantarkan pakaian bersih langsung ke lokasi Anda.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#FF9B88] px-7 py-3 text-sm font-bold text-slate-950 shadow-sm transition-transform duration-150 hover:bg-[#ff8a73] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  <span>Schedule a Pickup</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-semibold text-slate-900 transition-colors duration-150 hover:border-slate-900 hover:bg-slate-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247B7A]"
                >
                  Explore Services
                </button>
              </div>
            </div>

            {/* Right Column: Clean Laundry Photo + Turquoise Callout Block (matching reference) */}
            <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-3xl shadow-sm border border-slate-100">
              <div className="aspect-[4/3] lg:flex-1 overflow-hidden bg-slate-100">
                <OptimizedImage
                  asset={mediaAssets.heroFolded}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="bg-[#78D5D4] px-6 py-7 text-center text-slate-950">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-900">
                  WhatsApp Pickup · {siteConfig.serviceAreaLabel}
                </p>
                <a
                  href={`https://wa.me/${siteConfig.whatsapp.number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center justify-center gap-2 font-display text-2xl font-bold text-slate-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 rounded"
                >
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                  <span>{siteConfig.whatsapp.display}</span>
                </a>
                <p className="mt-1 text-xs font-medium text-slate-900">
                  {siteConfig.operatingHours.days} · {siteConfig.operatingHours.hours}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Laundry Services Grid */}
      <section className="bg-[#FFF8F1] py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#247B7A]">
                Layanan Kami
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Our Laundry Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="self-start sm:self-auto text-sm font-semibold text-[#247B7A] hover:text-slate-950 underline underline-offset-4 whitespace-nowrap"
            >
              Lihat detail tarif & estimasi →
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {siteConfig.services.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-3xl bg-white p-6 sm:p-7 shadow-sm border border-slate-100 transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#78D5D4]/25 text-[#247B7A]">
                    <ServiceIcon icon={service.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-slate-950">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.shortDescription}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                    {service.highlights.map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#247B7A]" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-slate-500">
                    {service.turnaroundEstimate}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/booking', `service=${service.id}`)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#FF9B88] px-5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-[#ff8a73] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                  >
                    Order Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works (Turquoise Section matching reference) */}
      <section className="bg-[#78D5D4] py-16 lg:py-20 text-slate-950">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 text-center">
          <h2 className="mx-auto max-w-2xl font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            The Easiest Way to Do Your Laundry
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-900">
            Empat langkah sederhana untuk pakaian bersih tanpa harus keluar rumah di wilayah Malang Kota.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.stepNumber} className="flex flex-col items-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#D95E48] shadow-sm">
                    <IconComponent className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-900 max-w-[26ch]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={() => onNavigate('/booking')}
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-8 py-3 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-sm transition-transform duration-150 hover:bg-slate-50 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
            >
              Schedule a Pickup
            </button>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Promo Collage + Why Choose Us (matching reference split) */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Column: 2x2 Asymmetric Editorial Collage */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {/* Top-left: Hanging garments photo */}
              <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100">
                <OptimizedImage
                  asset={mediaAssets.hangingGarment}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Top-right: Configurable Promo Card (Coral / Peach) */}
              {siteConfig.promo.enabled ? (
                <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FF9B88] p-5 sm:p-6 text-center text-slate-950 shadow-sm">
                  <Tag className="h-5 w-5 text-slate-950 mb-2" aria-hidden="true" />
                  <p className="font-display text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                    {siteConfig.promo.shortNumber}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-950">
                    {siteConfig.promo.headline}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-900">
                    {siteConfig.promo.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/booking', 'promo=10OFF')}
                    className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-white px-5 py-2 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-[#FFF8F1] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                  >
                    {siteConfig.promo.ctaLabel}
                  </button>
                </div>
              ) : (
                <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100">
                  <OptimizedImage
                    asset={mediaAssets.beddingLinen}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Bottom-left: Turquoise checkmark editorial block */}
              <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FFF8F1] p-5 sm:p-6 text-center border border-slate-100">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#78D5D4] text-slate-950">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 font-display text-sm font-bold text-slate-950">
                  Don&apos;t Get Up. We Got It.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Antar-jemput praktis khusus wilayah Malang Kota.
                </p>
              </div>

              {/* Bottom-right: Laundry pickup bag photo with curved bottom-right architectural corner */}
              <div className="aspect-[3/4] overflow-hidden rounded-2xl rounded-br-[56px] bg-slate-100">
                <OptimizedImage
                  asset={mediaAssets.pickupBag}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Right Column: Why Choose Us ("Satisfaction Guaranteed") */}
            <div className="lg:col-span-6 lg:pl-6">
              <p className="text-xs font-bold uppercase tracking-widest text-[#247B7A]">
                Why Choose Us
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Satisfaction Guaranteed
              </h2>

              <div className="mt-8 space-y-5">
                {WHY_CHOOSE_US.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={benefit.title} className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF8F1] text-[#D95E48] border border-[#FF9B88]/40">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950">
                          {benefit.title}
                        </h3>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-9">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#FF9B88] px-7 py-3 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-sm transition-colors hover:bg-[#ff8a73] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  Schedule a Pickup
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Coral Testimonial Section (clearly labeled as demo data) */}
      <section className="bg-[#FF9B88] py-16 lg:py-20 text-slate-950">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#D95E48] shadow-sm">
            <Quote className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-900">
            Ulasan Pelanggan · Data Demo Sementara
          </p>

          <blockquote className="mt-5 font-display text-lg sm:text-2xl font-medium leading-relaxed text-slate-950">
            &ldquo;{activeTestimonial.comment}&rdquo;
          </blockquote>

          {/* Customer Profile & Star Rating */}
          <div className="mt-7 flex flex-col items-center">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white font-display text-sm font-bold text-slate-950 shadow-sm"
            >
              {activeTestimonial.initials}
            </div>

            <div className="mt-3 flex items-center gap-1" aria-label={`Rating ${activeTestimonial.rating} dari 5 bintang`}>
              {Array.from({ length: activeTestimonial.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-4 w-4 fill-slate-950 text-slate-950"
                  aria-hidden="true"
                />
              ))}
            </div>

            <p className="mt-2 font-display text-base font-bold text-slate-950">
              {activeTestimonial.customerName}
            </p>
            <p className="text-xs text-slate-900">
              {activeTestimonial.district} · {activeTestimonial.serviceUsed}
            </p>
          </div>

          {/* Interactive Switcher */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePrevTestimonial}
              aria-label="Ulasan sebelumnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-slate-950 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTestimonialIndex(idx)}
                  aria-label={`Tampilkan ulasan ${idx + 1}`}
                  aria-pressed={idx === testimonialIndex}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === testimonialIndex ? 'w-7 bg-slate-950' : 'w-2.5 bg-slate-950/35'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNextTestimonial}
              aria-label="Ulasan berikutnya"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-slate-950 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
