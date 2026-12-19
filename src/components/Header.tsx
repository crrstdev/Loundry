import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { BrandMark } from './BrandMark';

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
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        {/* Zone 1: Brand wordmark + icon */}
        <a
          href="/"
          onClick={(e) => handleRouteClick(e, '/')}
          className="inline-flex items-center gap-2 font-display text-lg sm:text-[1.2rem] font-extrabold tracking-tight text-[#32143F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded-lg"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span>{siteConfig.brandName}</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-[#32143F]/85"
        >
          <a
            href="/#how-it-works"
            onClick={(e) => handleHomeSection(e, 'how-it-works')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            How It Works
          </a>
          <a
            href="/#our-services"
            onClick={(e) => handleHomeSection(e, 'our-services')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            Our Services
          </a>
          <a
            href="/#pricing"
            onClick={(e) => handleHomeSection(e, 'pricing')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#32143F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] rounded"
          >
            Pricing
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
            About Us
          </a>
        </nav>

        {/* Zone 3: Single primary pill CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/booking"
            onClick={(e) => handleRouteClick(e, '/booking')}
            className="hidden md:inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm transition-transform duration-150 hover:bg-[#431c54] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F] focus-visible:ring-offset-2"
          >
            <span>BOOK YOUR PICKUP</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-[#32143F] hover:bg-white transition-colors md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#32143F]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="border-t border-[#32143F]/10 bg-white px-5 pb-6 pt-3 md:hidden shadow-lg"
        >
          <div className="flex flex-col gap-1">
            <a
              href="/#how-it-works"
              onClick={(e) => handleHomeSection(e, 'how-it-works')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              How It Works
            </a>
            <a
              href="/#our-services"
              onClick={(e) => handleHomeSection(e, 'our-services')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              Our Services
            </a>
            <a
              href="/#pricing"
              onClick={(e) => handleHomeSection(e, 'pricing')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              Pricing
            </a>
            <a
              href="/about-us"
              onClick={(e) => handleRouteClick(e, '/about-us')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => handleRouteClick(e, '/contact')}
              className="flex min-h-[46px] items-center rounded-2xl px-4 text-base font-semibold text-[#32143F] hover:bg-[#EFE8FC]"
            >
              Contact Us
            </a>
            <a
              href="/booking"
              onClick={(e) => handleRouteClick(e, '/booking')}
              className="mt-3 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#32143F] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#431c54]"
            >
              <span>BOOK YOUR PICKUP</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
