import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export type AppRoute =
  | '/'
  | '/services'
  | '/about-us'
  | '/contact'
  | '/booking'
  | '/privacy-policy'
  | '/terms-conditions';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: AppRoute) => void;
}

const NAV_ITEMS: Array<{ label: string; path: AppRoute }> = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/services' },
  { label: 'About Us', path: '/about-us' },
  { label: 'Contact', path: '/contact' },
];

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-100">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247B7A] rounded-md"
        >
          {siteConfig.brandName}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247B7A] rounded ${
                  isActive
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#78D5D4]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + Mobile hamburger toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/booking"
            onClick={(e) => handleLinkClick(e, '/booking')}
            className="hidden md:inline-flex items-center justify-center rounded-full bg-[#FF9B88] px-5 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-sm transition-transform duration-150 hover:bg-[#ff8a73] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            Schedule a Pickup
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-800 hover:bg-slate-100 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#247B7A]"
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
          className="border-t border-slate-100 bg-white px-5 py-4 md:hidden shadow-md"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#78D5D4]/20 text-slate-950 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/booking"
              onClick={(e) => handleLinkClick(e, '/booking')}
              className="mt-3 flex min-h-[44px] items-center justify-center rounded-full bg-[#FF9B88] px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm hover:bg-[#ff8a73]"
            >
              Schedule a Pickup
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
