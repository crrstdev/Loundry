import { useCallback, useEffect, useState } from 'react';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { Footer } from './components/Footer';
import { AppRoute, Header } from './components/Header';
import { AboutUsPage } from './pages/AboutUsPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { applyRouteSeo } from './utils/seo';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/about-us',
  '/contact',
  '/booking',
  '/privacy-policy',
  '/terms-conditions',
];

function normalizePath(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if ((VALID_ROUTES as readonly string[]).includes(cleaned)) {
    return cleaned as AppRoute;
  }
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [search, setSearch] = useState<string>(() => window.location.search);

  useEffect(() => {
    applyRouteSeo(route);
  }, [route]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
      setSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (nextPath: AppRoute, options?: { hash?: string; query?: string }) => {
      const nextSearch = options?.query ? `?${options.query.replace(/^\?/, '')}` : '';
      const nextHash = options?.hash ? `#${options.hash.replace(/^#/, '')}` : '';
      const fullUrl = `${nextPath}${nextSearch}${nextHash}`;

      if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== fullUrl) {
        window.history.pushState({}, '', fullUrl);
      }

      setRoute(nextPath);
      setSearch(nextSearch);

      if (nextHash) {
        const targetId = nextHash.slice(1);
        requestAnimationFrame(() => {
          setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 40);
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const searchParams = new URLSearchParams(search);
  const initialServiceId = searchParams.get('service') ?? undefined;
  const initialWeight = searchParams.get('weight') ?? undefined;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#32143F]">
      <Header currentPath={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === '/' && <HomePage onNavigate={navigate} />}
        {route === '/about-us' && <AboutUsPage onNavigate={navigate} />}
        {route === '/contact' && <ContactPage />}
        {route === '/booking' && (
          <BookingPage initialServiceId={initialServiceId} initialWeight={initialWeight} />
        )}
        {route === '/privacy-policy' && <LegalPage mode="privacy" />}
        {route === '/terms-conditions' && <LegalPage mode="terms" />}
      </main>

      <Footer onNavigate={navigate} />
      <FloatingWhatsAppButton onNavigate={(path) => navigate(path)} />
    </div>
  );
}
