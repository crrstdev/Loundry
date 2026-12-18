import { useCallback, useEffect, useState } from 'react';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { Footer } from './components/Footer';
import { AppRoute, Header } from './components/Header';
import { AboutUsPage } from './pages/AboutUsPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { ServicesPage } from './pages/ServicesPage';
import { applyRouteSeo } from './utils/seo';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/services',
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

  const navigate = useCallback((nextPath: AppRoute, query?: string) => {
    const nextSearch = query ? `?${query.replace(/^\?/, '')}` : '';
    const fullUrl = `${nextPath}${nextSearch}`;
    if (`${window.location.pathname}${window.location.search}` !== fullUrl) {
      window.history.pushState({}, '', fullUrl);
    }
    setRoute(nextPath);
    setSearch(nextSearch);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const searchParams = new URLSearchParams(search);
  const initialServiceId = searchParams.get('service') ?? undefined;
  const initialPromo = searchParams.get('promo') === '10OFF';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header currentPath={route} onNavigate={(path) => navigate(path)} />

      <main className="flex-1">
        {route === '/' && <HomePage onNavigate={navigate} />}
        {route === '/services' && <ServicesPage onNavigate={navigate} />}
        {route === '/about-us' && <AboutUsPage onNavigate={navigate} />}
        {route === '/contact' && <ContactPage />}
        {route === '/booking' && (
          <BookingPage initialServiceId={initialServiceId} initialPromo={initialPromo} />
        )}
        {route === '/privacy-policy' && <LegalPage mode="privacy" />}
        {route === '/terms-conditions' && <LegalPage mode="terms" />}
      </main>

      <Footer onNavigate={(path) => navigate(path)} />
      <FloatingWhatsAppButton />
    </div>
  );
}
