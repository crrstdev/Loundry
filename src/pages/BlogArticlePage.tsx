import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Clock, MessageCircle } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { laundryPricing } from '../config/pricingConfig';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import {
  BLOG_ARTICLES,
  type BlogArticle,
  getBlogPath,
} from '../data/blogArticles';
import { trackSafeEvent } from '../utils/analytics';
import { formatIdr } from '../utils/pricingCalculator';

interface BlogArticlePageProps {
  article: BlogArticle;
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
  onNavigateBlog: (slug: string) => void;
}

function formatDateLabel(isoDate: string, lang: 'id' | 'en'): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function BlogArticlePage({
  article,
  onNavigate,
  onNavigateBlog,
}: BlogArticlePageProps) {
  const { language, t } = useTranslation();
  const content = article[language];
  const heroAsset = mediaAssets[article.imageKey];

  useEffect(() => {
    trackSafeEvent('article_read', { slug: article.slug });
  }, [article.slug]);

  const relatedArticles = article.relatedSlugs
    .map((s) => BLOG_ARTICLES.find((a) => a.slug === s))
    .filter((a): a is BlogArticle => Boolean(a));

  const relatedServices = article.relatedServiceIds
    .map((id) => {
      const entry = Object.values(laundryPricing).find((s) => s.id === id);
      return entry;
    })
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const waHref = `https://wa.me/${siteConfig.whatsapp.number}?text=${encodeURIComponent(
    t.whatsappMessages.floatingPrefill
  )}`;

  return (
    <article className="bg-white">
      {/* Header Band */}
      <header className="bg-[#DCCCF5] py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: 'Blog', href: '/blog' },
              { label: content.title },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />

          <p className="text-xs font-bold uppercase tracking-wider text-[#32143F]/80">
            {content.category}
          </p>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.1] tracking-tight text-[#32143F]">
            {content.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#32143F]/80">
            <span>{article.authorName}</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={article.publishedAt}>
                {language === 'en' ? 'Published' : 'Terbit'}:{' '}
                {formatDateLabel(article.publishedAt, language)}
              </time>
            </span>
            {article.updatedAt !== article.publishedAt && (
              <span>
                {language === 'en' ? 'Updated' : 'Diperbarui'}:{' '}
                <time dateTime={article.updatedAt}>
                  {formatDateLabel(article.updatedAt, language)}
                </time>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {content.readTimeLabel}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-5 sm:px-8 py-12 lg:py-16">
        <div className="overflow-hidden rounded-[32px] bg-[#F7F6F8] aspect-[16/10] shadow-[0_18px_48px_rgba(50,20,63,0.08)]">
          <OptimizedImage
            asset={{ ...heroAsset, alt: content.imageAlt }}
            priority
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-10 space-y-6 text-base leading-relaxed text-[#32143F]/90">
          {content.intro.map((para) => (
            <p key={para}>{para}</p>
          ))}

          {content.sections.map((section) => (
            <section key={section.heading} className="pt-4">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#32143F]">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-[#5C3D68]">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[#5C3D68] marker:text-[#32143F]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {section.subSections?.map((sub) => (
                <div key={sub.heading} className="mt-5 rounded-2xl bg-[#F7F6F8] p-5">
                  <h3 className="font-display text-lg font-extrabold text-[#32143F]">
                    {sub.heading}
                  </h3>
                  <div className="mt-2 space-y-2 text-sm text-[#5C3D68]">
                    {sub.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}

          <section className="pt-4 rounded-[28px] bg-[#EFE8FC] p-6 sm:p-8">
            <h2 className="font-display text-xl font-extrabold text-[#32143F]">
              {language === 'en' ? 'Key Takeaway' : 'Kesimpulan'}
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#32143F]/85">
              {content.conclusion}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="/booking"
                onClick={(e) => {
                  e.preventDefault();
                  trackSafeEvent('booking_click', { location: `blog_${article.slug}` });
                  onNavigate('/booking');
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54]"
              >
                <span>{content.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackSafeEvent('whatsapp_click', { location: `blog_${article.slug}` })
                }
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#DCCCF5]/40"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp 0812-9996-1712</span>
              </a>
            </div>
          </section>
        </div>

        {/* Related Services */}
        {relatedServices.length > 0 && (
          <section className="mt-12 border-t border-[#32143F]/10 pt-10">
            <h2 className="font-display text-xl font-extrabold text-[#32143F]">
              {language === 'en'
                ? 'Related Laundry Services'
                : 'Layanan PickupMe Laundry Terkait'}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedServices.map((service) => {
                const localized = t.services[service.id];
                const unitText = service.unit === 'kg' ? t.common.perKg : t.common.perItem;
                const detailRoute: AppRoute =
                  service.id === 'laundry-kiloan'
                    ? '/laundry-kiloan'
                    : service.id === 'cuci-dan-setrika' || service.id === 'setrika-saja'
                    ? '/cuci-setrika'
                    : '/laundry-bed-cover-sprei';
                return (
                  <a
                    key={service.id}
                    href={detailRoute}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(detailRoute);
                    }}
                    className="rounded-2xl border border-[#32143F]/10 bg-[#F7F6F8] p-5 hover:border-[#32143F]/30 transition-colors"
                  >
                    <p className="font-display text-base font-extrabold text-[#32143F]">
                      {localized.name}
                    </p>
                    {service.price !== null && (
                      <p className="mt-1 text-xs font-bold text-[#5C3D68] tabular-nums">
                        {formatIdr(service.price)}/{unitText}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-[#5C3D68]">{localized.description}</p>
                  </a>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-[#32143F]">
              <a
                href="/layanan"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/layanan');
                }}
                className="underline underline-offset-2 hover:text-[#4e2163]"
              >
                {language === 'en' ? 'View all services' : 'Lihat semua layanan'}
              </a>
              <a
                href="/harga"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/harga');
                }}
                className="underline underline-offset-2 hover:text-[#4e2163]"
              >
                {language === 'en' ? 'View full pricing' : 'Lihat daftar harga lengkap'}
              </a>
            </div>
          </section>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-12 border-t border-[#32143F]/10 pt-10">
            <h2 className="font-display text-xl font-extrabold text-[#32143F]">
              {language === 'en' ? 'Related Articles' : 'Artikel Lainnya'}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {relatedArticles.map((rel) => {
                const relContent = rel[language];
                return (
                  <a
                    key={rel.slug}
                    href={getBlogPath(rel.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateBlog(rel.slug);
                    }}
                    className="rounded-2xl border border-[#32143F]/10 bg-white p-5 shadow-sm hover:border-[#32143F]/30 transition-colors"
                  >
                    <p className="text-[11px] font-bold text-[#5C3D68]">{relContent.category}</p>
                    <p className="mt-1.5 font-display text-base font-extrabold text-[#32143F]">
                      {relContent.title}
                    </p>
                    <p className="mt-2 text-xs text-[#5C3D68] line-clamp-2">
                      {relContent.excerpt}
                    </p>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        <div className="mt-10 pt-6 border-t border-[#32143F]/10">
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#32143F] hover:text-[#4e2163]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'en' ? 'Back to Blog' : 'Kembali ke Daftar Blog'}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
