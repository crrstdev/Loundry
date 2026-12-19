import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { BrandMark } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';

export type AppRoute =
  | '/'
  | '/about-us'
  | '/contact'
  | '/booking'
  | '/privacy-policy'
  | '/terms-conditions';

interface HeaderProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHomeSection = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate('/', { hash });
  };

  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const surfaceClass =
    currentPath === '/'
      ? scrolled
        ? 'bg-[#DCCCF5]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(50,20,63,0.06)]'
        : 'bg-[#DCCCF5]'
      : scrolled
      ? 'bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm'
      : 'bg-white border-b border-slate-100';

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-200 ${surfaceClass}`}>
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Zone 1: Brand wordmark + icon */}
        <a
          href="/"
          onClick={(e) => handleRouteClick(e, '/')}
          className="inline-flex items-center gap-2 font-display text-lg sm:text-[1.15rem] font-extrabold tracking-tight text-[#32143F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded-lg"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span>{siteConfig.brandName}</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={t.nav.mainAria}
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-semibold text-[#32143F]/85"
        >
          <a
            href="/"
            onClick={(e) => handleRouteClick(e, '/')}
            aria-current={currentPath === '/' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/'
                ? 'text-[#32143F] underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.home}
          </a>
          <a
            href="/#how-it-works"
            onClick={(e) => handleHomeSection(e, 'how-it-works')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            {t.nav.howItWorks}
          </a>
          <a
            href="/#our-services"
            onClick={(e) => handleHomeSection(e, 'our-services')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            {t.nav.services}
          </a>
          <a
            href="/#pricing"
            onClick={(e) => handleHomeSection(e, 'pricing')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            {t.nav.pricing}
          </a>
          <a
            href="/about-us"
            onClick={(e) => handleRouteClick(e, '/about-us')}
            aria-current={currentPath === '/about-us' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/about-us'
                ? 'text-[#32143F] underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.about}
          </a>
          <a
            href="/contact"
            onClick={(e) => handleRouteClick(e, '/contact')}
            aria-current={currentPath === '/contact' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/contact'
                ? 'text-[#32143F] underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.contact}
          </a>
        </nav>

        {/* Zone 3: Language switcher + Primary CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden lg:block">
            <LanguageSwitcher variant="desktop" />
          </div>

          <a
            href="/booking"
            onClick={(e) => handleRouteClick(e, '/booking')}
            className="hidden lg:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2"
          >
            <span>{t.nav.bookNow}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/75 text-[#32143F] hover:bg-white transition-colors lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label={t.nav.mobileAria}
          className="border-t border-[#32143F]/10 bg-white px-5 pb-6 pt-3 lg:hidden shadow-lg"
        >
          <div className="flex flex-col gap-1">
            <a
              href="/"
              onClick={(e) => handleRouteClick(e, '/')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.home}
            </a>
            <a
              href="/#how-it-works"
              onClick={(e) => handleHomeSection(e, 'how-it-works')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.howItWorks}
            </a>
            <a
              href="/#our-services"
              onClick={(e) => handleHomeSection(e, 'our-services')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.services}
            </a>
            <a
              href="/#pricing"
              onClick={(e) => handleHomeSection(e, 'pricing')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.pricing}
            </a>
            <a
              href="/about-us"
              onClick={(e) => handleRouteClick(e, '/about-us')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.about}
            </a>
            <a
              href="/contact"
              onClick={(e) => handleRouteClick(e, '/contact')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              {t.nav.contact}
            </a>

            {/* Mobile Language Switcher inside hamburger menu */}
            <LanguageSwitcher variant="mobile" />

            <a
              href="/booking"
              onClick={(e) => handleRouteClick(e, '/booking')}
              className="mt-3 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54]"
            >
              <span>{t.nav.bookNow}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
