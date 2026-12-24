import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, Search } from 'lucide-react';
import { mediaAssets } from '../assets/media';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { AppRoute } from '../components/Header';
import { OptimizedImage } from '../components/OptimizedImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { BLOG_ARTICLES, getBlogPath } from '../data/blogArticles';
import { useTranslation } from '../contexts/LanguageContext';

interface BlogPageProps {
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

export function BlogPage({ onNavigate, onNavigateBlog }: BlogPageProps) {
  const { language } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const article of BLOG_ARTICLES) {
      set.add(article[language].category);
    }
    return Array.from(set);
  }, [language]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      const localized = article[language];
      const matchesCat =
        selectedCategory === 'ALL' || localized.category === selectedCategory;
      const matchesQuery =
        !q ||
        localized.title.toLowerCase().includes(q) ||
        localized.excerpt.toLowerCase().includes(q) ||
        localized.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [language, selectedCategory, searchQuery]);

  const handleArticleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string
  ) => {
    e.preventDefault();
    onNavigateBlog(slug);
  };

  return (
    <div className="bg-white">
      {/* Lavender Editorial Header */}
      <section className="bg-[#DCCCF5] py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Breadcrumbs
            items={[
              { label: language === 'en' ? 'Home' : 'Beranda', href: '/' },
              { label: 'Blog' },
            ]}
            onNavigate={onNavigate}
            tone="onLavender"
          />

          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-wide text-[#32143F]/80">
              {language === 'en'
                ? 'Garment Care & Laundry Guides · Malang City'
                : 'Panduan Perawatan Pakaian · Malang Kota'}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold leading-[1.05] tracking-tight text-[#32143F]">
              {language === 'en'
                ? 'PickupMe Laundry Blog & Care Tips'
                : 'Blog & Tips Perawatan Pakaian PickupMe Laundry'}
            </h1>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#32143F]/85 font-medium">
              {language === 'en'
                ? 'Practical guides on choosing a laundry service in Malang City, caring for everyday outfits, washing bed covers, and keeping clothes fresh.'
                : 'Panduan praktis seputar memilih jasa laundry di Malang Kota, merawat pakaian harian, mencuci bed cover dan sprei, serta menjaga baju tetap bersih dan wangi.'}
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md w-full">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C3D68]"
                aria-hidden="true"
              />
              <label htmlFor="blog-search" className="sr-only">
                {language === 'en' ? 'Search articles' : 'Cari artikel'}
              </label>
              <input
                id="blog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Search laundry tips...'
                    : 'Cari tips laundry atau perawatan...'
                }
                className="w-full min-h-[46px] rounded-full bg-white pl-11 pr-4 py-2.5 text-sm text-[#32143F] placeholder:text-[#5C3D68]/70 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#32143F]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#32143F] text-white'
                    : 'bg-white/85 text-[#32143F] hover:bg-white'
                }`}
              >
                {language === 'en' ? 'All Topics' : 'Semua Topik'}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#32143F] text-white'
                      : 'bg-white/85 text-[#32143F] hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16 lg:py-20 bg-[#F7F6F8]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {filteredArticles.length === 0 ? (
            <div className="rounded-[28px] bg-white p-10 text-center shadow-sm border border-[#32143F]/5">
              <p className="font-display text-lg font-extrabold text-[#32143F]">
                {language === 'en'
                  ? 'No matching articles found.'
                  : 'Artikel yang Anda cari belum ditemukan.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#32143F] px-5 py-2 text-xs font-bold text-white hover:bg-[#431c54]"
              >
                {language === 'en' ? 'Reset Filters' : 'Tampilkan Semua Artikel'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article, idx) => {
                const content = article[language];
                const asset = mediaAssets[article.imageKey];
                const href = getBlogPath(article.slug);

                return (
                  <RevealOnScroll key={article.slug} delayMs={Math.min(idx * 50, 200)}>
                    <article className="flex h-full flex-col overflow-hidden rounded-[28px] bg-white border border-[#32143F]/6 shadow-[0_12px_36px_rgba(50,20,63,0.05)] transition-transform duration-200 hover:-translate-y-1">
                      <a
                        href={href}
                        onClick={(e) => handleArticleClick(e, article.slug)}
                        className="block aspect-[16/10] w-full overflow-hidden bg-[#EFE8FC]"
                      >
                        <OptimizedImage
                          asset={{ ...asset, alt: content.imageAlt }}
                          priority={idx < 2}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                      </a>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#5C3D68]">
                          <span className="text-[#32143F]">{content.category}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {content.readTimeLabel}
                          </span>
                        </div>

                        <h2 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#32143F]">
                          <a
                            href={href}
                            onClick={(e) => handleArticleClick(e, article.slug)}
                            className="hover:underline underline-offset-2"
                          >
                            {content.title}
                          </a>
                        </h2>

                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#5C3D68]">
                          {content.excerpt}
                        </p>

                        <div className="mt-5 flex items-center justify-between border-t border-[#32143F]/10 pt-4 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-[#5C3D68]">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <time dateTime={article.publishedAt}>
                              {formatDateLabel(article.publishedAt, language)}
                            </time>
                          </span>
                          <a
                            href={href}
                            onClick={(e) => handleArticleClick(e, article.slug)}
                            className="inline-flex items-center gap-1 font-bold text-[#32143F] hover:text-[#4e2163]"
                          >
                            <span>{language === 'en' ? 'Read' : 'Baca'}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  </RevealOnScroll>
                );
              })}
            </div>
          )}

          {/* Cross-link banner back to Services & Pricing */}
          <div className="mt-14 rounded-[32px] bg-[#FFC3A5] p-8 sm:p-10 text-[#32143F] flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                {language === 'en'
                  ? 'Need laundry pickup in Malang City?'
                  : 'Butuh bantuan laundry antar jemput di Malang Kota?'}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#32143F]/85">
                {language === 'en'
                  ? 'Check transparent rates per kg or per item and schedule your doorstep pickup.'
                  : 'Cek tarif transparan per kilogram atau per item, lalu jadwalkan penjemputan langsung ke rumah atau kos Anda.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="/pricing"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/pricing');
                }}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#32143F] hover:bg-[#EFE8FC]"
              >
                {language === 'en' ? 'View Pricing' : 'Lihat Harga'}
              </a>
              <a
                href="/booking"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/booking');
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54]"
              >
                <span>{language === 'en' ? 'Book Now' : 'Pesan Laundry'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
