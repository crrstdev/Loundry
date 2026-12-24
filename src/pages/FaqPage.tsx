import { MessageCircle } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqSection } from '../components/FaqSection';
import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { trackSafeEvent } from '../utils/analytics';

interface FaqPageProps {
  onNavigate?: (path: AppRoute) => void;
}

export function FaqPage({ onNavigate }: FaqPageProps) {
  const { language, t } = useTranslation();
  const waHref = `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(
    t.whatsappMessages.floatingPrefill
  )}`;

  return (
    <div className="bg-white">
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: 'FAQ' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />
          <div className="text-center">
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">{t.faq.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#32143F]">
              {t.faq.title}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#32143F]/85 font-medium">
              {t.faq.subtitle}
            </p>
          </div>
        </div>
      </section>

      <FaqSection hideHeading />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="rounded-[32px] bg-[#FFC3A5] p-8 sm:p-10 text-center text-[#32143F]">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{t.faq.ctaTitle}</h2>
            <p className="mt-2 text-sm sm:text-base text-[#32143F]/85">{t.faq.ctaSubtitle}</p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSafeEvent('whatsapp_click', { location: 'faq_cta' })}
              className="mt-6 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-8 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54] transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4 text-[#FFC3A5]" aria-hidden="true" />
              <span>{t.faq.ctaButton}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
