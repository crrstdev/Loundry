import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { MALANG_KOTA_DISTRICTS } from '../utils/areaValidation';
import { buildContactWhatsAppUrl, isValidIndonesianPhone } from '../utils/whatsappBooking';

export function ContactPage() {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Masukkan nama Anda.';
    }
    if (!isValidIndonesianPhone(whatsapp.trim())) {
      nextErrors.whatsapp = 'Masukkan nomor WhatsApp aktif yang valid.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Format email tidak valid.';
    }
    if (message.trim().length < 5) {
      nextErrors.message = 'Tulis pesan atau pertanyaan Anda terlebih dahulu.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmittedUrl(null);
      return;
    }

    const url = buildContactWhatsAppUrl({
      name,
      whatsapp,
      email,
      message,
    });
    setSubmittedUrl(url);
  };

  return (
    <div className="bg-white">
      <section className="bg-[#FFF8F1] py-14 border-b border-slate-100">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#247B7A]">
            Hubungi Kami
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950">
            Let&apos;s Get Your Laundry Done!
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Punya pertanyaan seputar layanan, estimasi pengerjaan, atau area penjemputan di Malang
            Kota? Tim {siteConfig.brandName} siap membantu Anda.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Contact Info + Operational Area Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#78D5D4]/20 p-6 sm:p-8 border border-[#78D5D4]/40">
              <h2 className="font-display text-xl font-bold text-slate-950">
                Informasi Layanan
              </h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-slate-950">Area Layanan</dt>
                    <dd className="text-slate-700">{siteConfig.serviceAreaLabel} (Khusus Malang Kota)</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-slate-950">Jam Operasional</dt>
                    <dd className="text-slate-700">
                      {siteConfig.operatingHours.days}, {siteConfig.operatingHours.hours}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-slate-950">WhatsApp Resmi</dt>
                    <dd className="text-slate-700">{siteConfig.whatsapp.display}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-slate-950">Instagram</dt>
                    <dd>
                      <a
                        href={siteConfig.social.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#247B7A] font-semibold hover:underline"
                      >
                        {siteConfig.social.instagramHandle}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6">
                <a
                  href={`https://wa.me/${siteConfig.whatsapp.number}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#247B7A] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1c6463] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat Langsung via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Operational Map Section (updates cleanly when officialAddress / googleMapsEmbedUrl is configured) */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Peta Lokasi Operasional
              </h2>
              {siteConfig.location.googleMapsEmbedUrl ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 aspect-[4/3]">
                  <iframe
                    title="Peta Lokasi Operasional PickupMe Laundry Malang Kota"
                    src={siteConfig.location.googleMapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <div className="mt-4 rounded-2xl bg-[#FFF8F1] p-5 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-900">
                    {siteConfig.location.officialAddress ||
                      'Pin Google Maps lokasi operasional resmi akan ditampilkan setelah alamat outlet final tersedia.'}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Saat ini operasional antar-jemput melayani seluruh 5 kecamatan di wilayah Malang Kota:{' '}
                    {MALANG_KOTA_DISTRICTS.join(', ')}.
                  </p>
                  <a
                    href={siteConfig.location.googleMapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#247B7A] hover:underline"
                  >
                    <span>Lihat Area Malang Kota di Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Message Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-slate-950">
                Kirim Pesan atau Pertanyaan
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Isi formulir di bawah ini untuk menyiapkan pesan pertanyaan langsung ke WhatsApp kami.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-900">
                    Nama Pelanggan <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Nadia Putri"
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-whatsapp"
                      className="block text-sm font-semibold text-slate-900"
                    >
                      Nomor WhatsApp <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-whatsapp"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="081234567890"
                      className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                    />
                    {errors.whatsapp && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-900">
                      Email (Opsional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-900">
                    Pesan atau Pertanyaan <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tulis kebutuhan laundry atau pertanyaan Anda..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-[#247B7A] focus:outline-none focus:ring-2 focus:ring-[#78D5D4]/40"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#FF9B88] px-8 py-3 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-[#ff8a73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </form>

              {submittedUrl && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl bg-[#78D5D4]/20 p-5 border border-[#78D5D4]/50"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#247B7A] mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950">
                        Pesan Anda Siap Dikirim ke WhatsApp
                      </h3>
                      <p className="mt-1 text-sm text-slate-700">
                        Klik tombol di bawah untuk melanjutkan percakapan langsung dengan admin
                        PickupMe Laundry.
                      </p>
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#247B7A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1c6463]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Buka WhatsApp Sekarang</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
