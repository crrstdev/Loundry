import { ArrowUpRight, Instagram, MessageCircle } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { BrandMark } from './BrandMark';
import type { AppRoute } from './Header';
import { trackSafeEvent } from '../utils/analytics';

interface FooterProps {
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

const SERVICE_DETAIL_ROUTE: Record<string, AppRoute> = {
  'laundry-kiloan': '/laundry-kiloan',
  'cuci-dan-setrika': '/cuci-setrika',
  'setrika-saja': '/cuci-setrika',
  'bed-cover': '/laundry-bed-cover-sprei',
  sprei: '/laundry-bed-cover-sprei',
};

export function Footer({ onNavigate }: FooterProps) {
  const { t, formatText } = useTranslation();

  const handleRoute = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#32143F] text-white pt-16 pb-24 md:pb-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <a
              href="/"
              onClick={(e) => handleRoute(e, '/')}
              className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-white"
            >
              <BrandMark className="h-7 w-7 shrink-0" inverted />
              <span>{siteConfig.brandName}</span>
            </a>
            <p className="mt-4 font-display text-2xl font-bold tracking-tight text-[#DCCCF5]">
              {t.common.tagline}
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/75">
              {t.footer.description}
            </p>
            <a
              href="/booking"
              onClick={(e) => handleRoute(e, '/booking')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFC3A5] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#32143F] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#ffb48f]"
            >
              <span>{t.footer.cta}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#DCCCF5]">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <a href="/" onClick={(e) => handleRoute(e, '/')} className="hover:text-white transition-colors">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="/layanan" onClick={(e) => handleRoute(e, '/layanan')} className="hover:text-white transition-colors">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="/harga" onClick={(e) => handleRoute(e, '/harga')} className="hover:text-white transition-colors">
                  {t.nav.pricing}
                </a>
              </li>
              <li>
                <a href="/how-it-works" onClick={(e) => handleRoute(e, '/how-it-works')} className="hover:text-white transition-colors">
                  {t.nav.howItWorks}
                </a>
              </li>
              <li>
                <a href="/tentang-kami" onClick={(e) => handleRoute(e, '/tentang-kami')} className="hover:text-white transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="/kontak" onClick={(e) => handleRoute(e, '/kontak')} className="hover:text-white transition-colors">
                  {t.nav.contact}
                </a>
              </li>
              <li>
                <a href="/blog" onClick={(e) => handleRoute(e, '/blog')} className="hover:text-white transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="/faq" onClick={(e) => handleRoute(e, '/faq')} className="hover:text-white transition-colors">
                  {t.nav.faq}
                </a>
              </li>
            </ul>
          </div>

          {/* Our Services */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#DCCCF5]">
              {t.footer.servicesTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {siteConfig.services.map((service) => {
                const detailRoute = SERVICE_DETAIL_ROUTE[service.id] ?? '/layanan';
                return (
                  <li key={service.id}>
                    {service.available ? (
                      <a
                        href={detailRoute}
                        onClick={(e) => handleRoute(e, detailRoute)}
                        className="hover:text-white transition-colors"
                      >
                        {t.services[service.id].name}
                      </a>
                    ) : (
                      <a
                        href="/layanan"
                        onClick={(e) => handleRoute(e, '/layanan')}
                        className="inline-flex items-center gap-1.5 text-white/60 hover:text-white/90 transition-colors"
                      >
                        <span>{t.services[service.id].name}</span>
                        <span className="text-[11px] font-semibold text-[#FFC3A5]/85">
                          ({t.common.comingSoon})
                        </span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#DCCCF5]">
              {t.footer.connectTitle}
            </h3>
            <div className="mt-4 space-y-3 text-sm text-white/85">
              <a
                href={`https://wa.me/${siteConfig.whatsapp.number}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSafeEvent('whatsapp_click', { location: 'footer' })}
                className="flex items-center gap-3 hover:text-white transition-colors"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#FFC3A5]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{siteConfig.whatsapp.display}</span>
              </a>
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-white transition-colors"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#DCCCF5]">
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{siteConfig.social.instagramHandle}</span>
              </a>
              <p className="pt-2 text-xs text-white/65">
                {siteConfig.domain} · {siteConfig.serviceAreaLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>{formatText(t.footer.copyright, { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/privacy-policy"
              onClick={(e) => handleRoute(e, '/privacy-policy')}
              className="hover:text-white transition-colors"
            >
              {t.footer.privacy}
            </a>
            <a
              href="/cancellation-policy"
              onClick={(e) => handleRoute(e, '/cancellation-policy')}
              className="hover:text-white transition-colors"
            >
              {t.footer.cancellation}
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleRoute(e, '/terms-and-conditions')}
              className="hover:text-white transition-colors"
            >
              {t.footer.terms}
            </a>
            <a
              href="/courier/login"
              rel="nofollow"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/courier/login');
                window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-white/55 hover:text-white transition-colors"
            >
              Portal Kurir
            </a>
            <a
              href="/admin"
              rel="nofollow"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/admin');
                window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-white/55 hover:text-white transition-colors"
            >
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
