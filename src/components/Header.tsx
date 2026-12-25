import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useTranslation } from '../contexts/LanguageContext';
import { BrandMark } from './BrandMark';
import { LanguageSwitcher } from './LanguageSwitcher';

export type AppRoute =
  | '/'
  | '/layanan'
  | '/laundry-kiloan'
  | '/cuci-setrika'
  | '/laundry-bed-cover-sprei'
  | '/harga'
  | '/how-it-works'
  | '/tentang-kami'
  | '/kontak'
  | '/booking'
  | '/faq'
  | '/blog'
  | '/privacy-policy'
  | '/terms-and-conditions'
  | '/cancellation-policy';

interface HeaderProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute, options?: { hash?: string; query?: string }) => void;
}

const SERVICE_SUBROUTES: readonly AppRoute[] = [
  '/layanan',
  '/laundry-kiloan',
  '/cuci-setrika',
  '/laundry-bed-cover-sprei',
];

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { language, t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopServicesOpen, setDesktopServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDesktopServicesOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    setDesktopServicesOpen(false);
    setMobileServicesOpen(false);
    onNavigate(path);
  };

  const serviceSubLinks: Array<{ path: AppRoute; label: string; desc?: string }> =
    language === 'en'
      ? [
          { path: '/layanan', label: 'All Services', desc: 'Complete Malang City laundry catalog' },
          { path: '/laundry-kiloan', label: 'Laundry by Weight', desc: 'From Rp8.000/kg' },
          { path: '/cuci-setrika', label: 'Wash & Iron', desc: 'Rp11.000/kg · Ironing Only Rp8.000/kg' },
          { path: '/laundry-bed-cover-sprei', label: 'Bed Cover & Bedsheets', desc: 'Rp37.000 & Rp25.000/item' },
        ]
      : [
          { path: '/layanan', label: 'Semua Layanan', desc: 'Katalog lengkap layanan Malang Kota' },
          { path: '/laundry-kiloan', label: 'Laundry Kiloan', desc: 'Mulai Rp8.000/kg' },
          { path: '/cuci-setrika', label: 'Cuci Setrika', desc: 'Rp11.000/kg · Setrika Saja Rp8.000/kg' },
          { path: '/laundry-bed-cover-sprei', label: 'Bed Cover & Sprei', desc: 'Rp37.000 & Rp25.000/item' },
        ];

  const isServiceSectionActive = SERVICE_SUBROUTES.includes(currentPath);

  const isLavenderTop =
    currentPath === '/' ||
    currentPath === '/layanan' ||
    currentPath === '/harga' ||
    currentPath === '/how-it-works' ||
    currentPath === '/blog' ||
    currentPath === '/faq';

  const surfaceClass = isLavenderTop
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

        {/* Zone 2: Clean Desktop Navigation (Beranda, Layanan dropdown, Harga, Tentang Kami, Kontak) */}
        <nav
          aria-label={t.nav.mainAria}
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-semibold text-[#32143F]/80"
        >
          <a
            href="/"
            onClick={(e) => handleRouteClick(e, '/')}
            aria-current={currentPath === '/' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/'
                ? 'text-[#32143F] font-bold underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.home}
          </a>

          {/* Accessible Dropdown for Layanan */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDesktopServicesOpen((prev) => !prev)}
              aria-expanded={desktopServicesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
                isServiceSectionActive
                  ? 'text-[#32143F] font-bold underline underline-offset-4 decoration-2'
                  : 'hover:text-[#32143F]'
              }`}
            >
              <span>{t.nav.services}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  desktopServicesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {desktopServicesOpen && (
              <div
                role="menu"
                aria-label={t.nav.services}
                className="absolute left-0 top-full mt-2.5 w-64 rounded-2xl border border-[#32143F]/10 bg-white p-2 shadow-xl"
              >
                {serviceSubLinks.map((sub) => {
                  const isActive = currentPath === sub.path;
                  return (
                    <a
                      key={sub.path}
                      href={sub.path}
                      role="menuitem"
                      onClick={(e) => handleRouteClick(e, sub.path)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`block rounded-xl px-3.5 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-[#EFE8FC] text-[#32143F]'
                          : 'text-[#32143F] hover:bg-[#F7F6F8]'
                      }`}
                    >
                      <span className="block text-[13px] font-bold">{sub.label}</span>
                      {sub.desc && (
                        <span className="block text-[11px] font-medium text-[#32143F]/65 mt-0.5">
                          {sub.desc}
                        </span>
                      )}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <a
            href="/harga"
            onClick={(e) => handleRouteClick(e, '/harga')}
            aria-current={currentPath === '/harga' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/harga'
                ? 'text-[#32143F] font-bold underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.pricing}
          </a>

          <a
            href="/tentang-kami"
            onClick={(e) => handleRouteClick(e, '/tentang-kami')}
            aria-current={currentPath === '/tentang-kami' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/tentang-kami'
                ? 'text-[#32143F] font-bold underline underline-offset-4 decoration-2'
                : 'hover:text-[#32143F]'
            }`}
          >
            {t.nav.about}
          </a>

          <a
            href="/kontak"
            onClick={(e) => handleRouteClick(e, '/kontak')}
            aria-current={currentPath === '/kontak' ? 'page' : undefined}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded ${
              currentPath === '/kontak'
                ? 'text-[#32143F] font-bold underline underline-offset-4 decoration-2'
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
            aria-current={currentPath === '/booking' ? 'page' : undefined}
            className={`hidden lg:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#32143F] px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2 ${
              currentPath === '/booking' ? 'ring-2 ring-[#32143F]/40 ring-offset-2' : ''
            }`}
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
              aria-current={currentPath === '/' ? 'page' : undefined}
              className={`flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold transition-colors ${
                currentPath === '/'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F] hover:bg-[#EFE8FC]'
              }`}
            >
              {t.nav.home}
            </a>

            {/* Expandable Layanan sub-links */}
            <div>
              <button
                type="button"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                aria-expanded={mobileServicesOpen}
                className={`flex min-h-[46px] w-full items-center justify-between rounded-2xl px-4 text-base font-semibold transition-colors cursor-pointer ${
                  isServiceSectionActive
                    ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                    : 'text-[#32143F] hover:bg-[#EFE8FC]'
                }`}
              >
                <span>{t.nav.services}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileServicesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileServicesOpen && (
                <div className="ml-4 mt-1 flex flex-col gap-1 border-l-2 border-[#DCCCF5] pl-3">
                  {serviceSubLinks.map((sub) => {
                    const isActive = currentPath === sub.path;
                    return (
                      <a
                        key={sub.path}
                        href={sub.path}
                        onClick={(e) => handleRouteClick(e, sub.path)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[40px] items-center rounded-xl px-3 text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                            : 'text-[#32143F]/85 hover:bg-[#F7F6F8]'
                        }`}
                      >
                        {sub.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href="/harga"
              onClick={(e) => handleRouteClick(e, '/harga')}
              aria-current={currentPath === '/harga' ? 'page' : undefined}
              className={`flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold transition-colors ${
                currentPath === '/harga'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F] hover:bg-[#EFE8FC]'
              }`}
            >
              {t.nav.pricing}
            </a>

            <a
              href="/kontak"
              onClick={(e) => handleRouteClick(e, '/kontak')}
              aria-current={currentPath === '/kontak' ? 'page' : undefined}
              className={`flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold transition-colors ${
                currentPath === '/kontak'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F] hover:bg-[#EFE8FC]'
              }`}
            >
              {t.nav.contact}
            </a>

            <div className="my-1 border-t border-[#32143F]/10" />

            <a
              href="/tentang-kami"
              onClick={(e) => handleRouteClick(e, '/tentang-kami')}
              aria-current={currentPath === '/tentang-kami' ? 'page' : undefined}
              className={`flex min-h-[42px] items-center rounded-2xl px-4 text-sm font-semibold transition-colors ${
                currentPath === '/tentang-kami'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F]/80 hover:bg-[#F7F6F8]'
              }`}
            >
              {t.nav.about}
            </a>

            <a
              href="/blog"
              onClick={(e) => handleRouteClick(e, '/blog')}
              aria-current={currentPath === '/blog' ? 'page' : undefined}
              className={`flex min-h-[42px] items-center rounded-2xl px-4 text-sm font-semibold transition-colors ${
                currentPath === '/blog'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F]/80 hover:bg-[#F7F6F8]'
              }`}
            >
              Blog
            </a>

            <a
              href="/faq"
              onClick={(e) => handleRouteClick(e, '/faq')}
              aria-current={currentPath === '/faq' ? 'page' : undefined}
              className={`flex min-h-[42px] items-center rounded-2xl px-4 text-sm font-semibold transition-colors ${
                currentPath === '/faq'
                  ? 'bg-[#EFE8FC] text-[#32143F] font-bold'
                  : 'text-[#32143F]/80 hover:bg-[#F7F6F8]'
              }`}
            >
              {t.nav.faq}
            </a>

            {/* Mobile Language Switcher inside hamburger menu */}
            <LanguageSwitcher variant="mobile" />

            <a
              href="/booking"
              onClick={(e) => handleRouteClick(e, '/booking')}
              aria-current={currentPath === '/booking' ? 'page' : undefined}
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
