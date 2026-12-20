import { useCallback, useEffect, useState } from 'react';
import { BackToTop } from './components/BackToTop';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { Footer } from './components/Footer';
import { AppRoute, Header } from './components/Header';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AboutUsPage } from './pages/AboutUsPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LegalPage } from './pages/LegalPage';
import { PricingPage } from './pages/PricingPage';
import { ServicesPage } from './pages/ServicesPage';
import { applyRouteSeo } from './utils/seo';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/services',
  '/pricing',
  '/how-it-works',
  '/about',
  '/contact',
  '/booking',
  '/faq',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cancellation-policy',
];

function normalizePath(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/about-us') {
    return '/about';
  }
  if (cleaned === '/terms-conditions') {
    return '/terms-and-conditions';
  }
  if ((VALID_ROUTES as readonly string[]).includes(cleaned)) {
    return cleaned as AppRoute;
  }
  return '/';
}

function AppShell() {
  const { language, t } = useLanguage();
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [search, setSearch] = useState<string>(() => window.location.search);

  useEffect(() => {
    applyRouteSeo(route, language, t);
  }, [route, language, t]);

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
        {route === '/services' && <ServicesPage onNavigate={navigate} />}
        {route === '/pricing' && <PricingPage onNavigate={navigate} />}
        {route === '/how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {route === '/about' && <AboutUsPage onNavigate={navigate} />}
        {route === '/contact' && <ContactPage />}
        {route === '/booking' && (
          <BookingPage
            initialServiceId={initialServiceId}
            initialWeight={initialWeight}
            onNavigate={navigate}
          />
        )}
        {route === '/faq' && <FaqPage />}
        {route === '/privacy-policy' && <LegalPage mode="privacy" onNavigate={navigate} />}
        {route === '/terms-and-conditions' && <LegalPage mode="terms" onNavigate={navigate} />}
        {route === '/cancellation-policy' && (
          <LegalPage mode="cancellation" onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />
      <BackToTop />
      <FloatingWhatsAppButton onNavigate={(path) => navigate(path)} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
