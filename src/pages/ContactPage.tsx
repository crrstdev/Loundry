import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { trackSafeEvent } from '../utils/analytics';
import { MALANG_KOTA_DISTRICTS } from '../utils/areaValidation';
import { buildContactWhatsAppUrl, isValidIndonesianPhone } from '../utils/whatsappBooking';

interface ContactPageProps {
  onNavigate?: (path: AppRoute) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const { language, t, formatText } = useTranslation();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [hasSubmittedInvalid, setHasSubmittedInvalid] = useState(false);
  const [hasSubmittedValid, setHasSubmittedValid] = useState(false);

  const validateFields = () => {
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = t.contact.errors.name;
    if (!isValidIndonesianPhone(whatsapp.trim())) nextErrors.whatsapp = t.contact.errors.whatsapp;
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = t.contact.errors.email;
    }
    if (message.trim().length < 5) nextErrors.message = t.contact.errors.message;
    return nextErrors;
  };

  const errors = useMemo(() => {
    if (!hasSubmittedInvalid) return {};
    return validateFields();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSubmittedInvalid, name, whatsapp, email, message, language]);

  const submittedUrl = useMemo(() => {
    if (!hasSubmittedValid) return null;
    return buildContactWhatsAppUrl({ name, whatsapp, email, message }, siteConfig.whatsapp.number, language);
  }, [hasSubmittedValid, name, whatsapp, email, message, language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateFields();
    if (Object.keys(nextErrors).length > 0) {
      setHasSubmittedInvalid(true);
      setHasSubmittedValid(false);
      return;
    }
    setHasSubmittedInvalid(false);
    setHasSubmittedValid(true);
  };

  return (
    <div className="bg-white">
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: language === 'en' ? 'Contact' : 'Kontak' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />
          <p className="text-xs font-bold tracking-wide text-[#32143F]/80">{t.contact.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
            {language === 'en'
              ? 'Contact PickupMe Laundry Malang City'
              : 'Kontak PickupMe Laundry Malang Kota'}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
            {t.contact.subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Info Card + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[32px] bg-[#F7F6F8] p-7">
              <h2 className="font-display text-xl font-extrabold text-[#32143F]">
                {siteConfig.brandName}
              </h2>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-[#32143F]">{t.contact.areaLabel}</dt>
                    <dd className="text-[#5C3D68]">
                      {formatText(t.contact.areaValue, {
                        districts: MALANG_KOTA_DISTRICTS.join(', '),
                      })}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-[#32143F]">{t.contact.whatsappLabel}</dt>
                    <dd className="text-[#5C3D68] tabular-nums">{siteConfig.whatsapp.display}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-[#32143F]">{t.contact.instagramLabel}</dt>
                    <dd>
                      <a
                        href={siteConfig.social.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#32143F] underline underline-offset-2"
                      >
                        {siteConfig.social.instagramHandle}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-[#32143F]">{t.contact.websiteLabel}</dt>
                    <dd className="text-[#5C3D68]">{siteConfig.domain}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-bold text-[#32143F]">{t.contact.hoursLabel}</dt>
                    <dd className="text-[#5C3D68]">
                      {t.common.operatingDays} · {t.common.operatingHours}
                    </dd>
                  </div>
                </div>
              </dl>

              <a
                href={`https://wa.me/${siteConfig.whatsapp.number}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSafeEvent('whatsapp_click', { location: 'contact_info' })}
                className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#FFC3A5]" aria-hidden="true" />
                <span>{t.contact.chatNow}</span>
              </a>
            </div>

            <div className="rounded-[32px] bg-[#F7F6F8] p-6">
              <h2 className="font-display text-lg font-extrabold text-[#32143F]">
                {t.contact.mapCardTitle}
              </h2>
              {siteConfig.location.googleMapsEmbedUrl ? (
                <div className="mt-4 aspect-[4/3] overflow-hidden rounded-2xl">
                  <iframe
                    title={t.contact.mapIframeTitle}
                    src={siteConfig.location.googleMapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <>
                  <p className="mt-2 text-xs text-[#5C3D68]">
                    {siteConfig.location.officialOutletAddress || t.contact.mapNote}
                  </p>
                  <div className="mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-[#EFE8FC]">
                    <iframe
                      title={t.contact.mapIframeTitle}
                      src={siteConfig.location.openStreetMapEmbedUrl}
                      className="h-full w-full border-0"
                      loading="lazy"
                    />
                  </div>
                  <a
                    href={siteConfig.location.openStreetMapLinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#32143F] hover:underline"
                  >
                    <span>{t.contact.mapOpenLink}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-[32px] bg-[#F7F6F8] p-7 sm:p-10">
              <h2 className="font-display text-2xl font-extrabold text-[#32143F]">
                {t.contact.formTitle}
              </h2>
              <p className="mt-2 text-sm text-[#5C3D68]">{t.contact.formSubtitle}</p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-bold text-[#32143F]">
                    {t.contact.name} <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setHasSubmittedValid(false);
                    }}
                    placeholder={t.contact.namePlaceholder}
                    className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-wa" className="block text-xs font-bold text-[#32143F]">
                      {t.contact.whatsapp}{' '}
                      <span className="text-red-600">{t.common.requiredMark}</span>
                    </label>
                    <input
                      id="c-wa"
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => {
                        setWhatsapp(e.target.value);
                        setHasSubmittedValid(false);
                      }}
                      placeholder={t.contact.whatsappPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.whatsapp && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="c-email" className="block text-xs font-bold text-[#32143F]">
                      {t.contact.email} ({t.common.optional})
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setHasSubmittedValid(false);
                      }}
                      placeholder={t.contact.emailPlaceholder}
                      className="mt-1.5 w-full min-h-[46px] rounded-2xl bg-white border border-[#32143F]/15 px-4 py-2.5 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className="block text-xs font-bold text-[#32143F]">
                    {t.contact.message}{' '}
                    <span className="text-red-600">{t.common.requiredMark}</span>
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setHasSubmittedValid(false);
                    }}
                    placeholder={t.contact.messagePlaceholder}
                    className="mt-1.5 w-full rounded-2xl bg-white border border-[#32143F]/15 px-4 py-3 text-sm text-[#32143F] focus:border-[#32143F] focus:outline-none focus:ring-2 focus:ring-[#DCCCF5]"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-8 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-colors"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t.contact.submit}</span>
                </button>
              </form>

              {submittedUrl && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl bg-[#DCCCF5] p-5 text-[#32143F] animate-fade-up"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-display font-bold">{t.contact.successTitle}</p>
                      <p className="mt-1 text-xs text-[#32143F]/80">{t.contact.successSubtitle}</p>
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-5 py-2 text-xs font-bold text-white hover:bg-[#431c54]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#FFC3A5]" aria-hidden="true" />
                        <span>{t.contact.openWhatsApp}</span>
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
