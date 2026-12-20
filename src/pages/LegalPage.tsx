import { AlertTriangle, FileText } from 'lucide-react';
import { CourierChecklistCard } from '../components/CourierChecklistCard';
import type { AppRoute } from '../components/Header';
import { siteConfig, TERMS_VERSION } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms' | 'cancellation';
  onNavigate?: (path: AppRoute) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  const { t } = useTranslation();

  const legalNav: Array<{ path: AppRoute; label: string; active: boolean }> = [
    { path: '/terms-and-conditions', label: t.legal.navTerms, active: mode === 'terms' },
    { path: '/privacy-policy', label: t.legal.navPrivacy, active: mode === 'privacy' },
    {
      path: '/cancellation-policy',
      label: t.legal.navCancellation,
      active: mode === 'cancellation',
    },
    { path: '/contact', label: t.legal.navContact, active: false },
  ];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const title =
    mode === 'terms'
      ? t.legal.termsTitle
      : mode === 'privacy'
      ? t.legal.privacyTitle
      : t.legal.cancellationTitle;

  const subtitle =
    mode === 'terms'
      ? t.legal.termsSubtitle
      : mode === 'privacy'
      ? t.legal.privacySubtitle
      : t.legal.cancellationSubtitle;

  const simpleSections =
    mode === 'privacy' ? t.legal.privacySections : t.legal.cancellationSections;

  return (
    <div className="bg-white py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* Header block */}
        <header className="rounded-[32px] bg-[#EFE8FC] p-6 sm:p-10 text-[#32143F]">
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs font-bold uppercase tracking-widest text-[#5C3D68]">
            <span className="inline-flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {siteConfig.brandName} · {siteConfig.domain}
              </span>
            </span>
            {mode === 'terms' && (
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold tracking-normal normal-case text-[#32143F] shrink-0">
                {t.legal.versionLabel}: {TERMS_VERSION}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-tight text-[#32143F]">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#5C3D68]">
            {subtitle}
          </p>

          {/* Legal Navigation */}
          <nav
            aria-label={t.legal.navAria}
            className="mt-6 flex flex-wrap gap-2 border-t border-[#32143F]/10 pt-5"
          >
            {legalNav.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                aria-current={item.active ? 'page' : undefined}
                className={`inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  item.active
                    ? 'bg-[#32143F] text-white'
                    : 'bg-white/85 text-[#32143F] hover:bg-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* Body Content */}
        {mode === 'terms' ? (
          <div className="mt-8 space-y-6">
            {t.legal.termsArticles.map((article) => (
              <article
                key={article.number}
                className="rounded-[28px] border border-[#DCCCF5] bg-white p-6 sm:p-8 shadow-[0_10px_30px_rgba(50,20,63,0.04)]"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DCCCF5] font-display text-lg font-extrabold text-[#32143F] tabular-nums">
                    {article.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#32143F]">
                      {article.number}. {article.title}
                    </h2>

                    {article.intro && (
                      <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68]">
                        {article.intro}
                      </p>
                    )}

                    {article.subheading && (
                      <p className="mt-3 text-sm font-bold text-[#32143F]">{article.subheading}</p>
                    )}

                    {article.bulletMode ? (
                      <ul className="mt-3 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68] list-disc pl-5 marker:text-[#32143F]">
                        {article.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <ol className="mt-3 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68] list-decimal pl-5 marker:font-bold marker:text-[#32143F]">
                        {article.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ol>
                    )}

                    {article.calloutTitle && article.calloutBody && (
                      <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#FFC3A5]/45 border border-[#FFC3A5] p-4 text-sm text-[#32143F]">
                        <AlertTriangle
                          className="h-5 w-5 shrink-0 text-[#32143F] mt-0.5"
                          aria-hidden="true"
                        />
                        <p className="leading-relaxed">
                          <strong className="font-extrabold">{article.calloutTitle}</strong>{' '}
                          {article.calloutBody}
                        </p>
                      </div>
                    )}

                    {article.footerNote && (
                      <p className="mt-5 rounded-2xl bg-[#F7F6F8] p-4 text-sm leading-relaxed text-[#32143F] font-medium border border-[#32143F]/8">
                        {article.footerNote}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}

            {/* Brand Closing Card */}
            <div className="rounded-[28px] bg-[#32143F] p-6 sm:p-8 text-center text-white">
              <p className="font-display text-2xl font-extrabold">{siteConfig.brandName}</p>
              <p className="mt-2 text-sm sm:text-base text-[#DCCCF5]">
                {t.legal.termsFooterTagline}
              </p>
            </div>

            {/* Interactive Courier Handover Checklist */}
            <div className="pt-4">
              <CourierChecklistCard />
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {simpleSections.map((section) => (
              <section
                key={section.title}
                className="rounded-[28px] border border-[#DCCCF5] bg-white p-6 sm:p-8 shadow-[0_10px_30px_rgba(50,20,63,0.04)]"
              >
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#32143F]">
                  {section.title}
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#5C3D68]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
