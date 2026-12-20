import { useCallback, useEffect, useState } from 'react';
import { BackToTop } from './components/BackToTop';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { Footer } from './components/Footer';
import { AppRoute, Header } from './components/Header';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AboutUsPage } from './pages/AboutUsPage';
import { AdminCourierPage } from './pages/AdminCourierPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { CourierChecklistPage } from './pages/courier/CourierChecklistPage';
import { CourierDashboardPage } from './pages/courier/CourierDashboardPage';
import { CourierLoginPage } from './pages/courier/CourierLoginPage';
import { CourierOrdersPage } from './pages/courier/CourierOrdersPage';
import { CourierPdfPage } from './pages/courier/CourierPdfPage';
import { CourierProfilePage } from './pages/courier/CourierProfilePage';
import { CourierRegisterPage } from './pages/courier/CourierRegisterPage';
import { CourierVerifyPage } from './pages/courier/CourierVerifyPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LegalPage } from './pages/LegalPage';
import { PricingPage } from './pages/PricingPage';
import { ServicesPage } from './pages/ServicesPage';
import { VerifyChecklistPage } from './pages/VerifyChecklistPage';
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

function isPortalPathname(pathname: string): boolean {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return (
    cleaned === '/courier' ||
    cleaned.startsWith('/courier/') ||
    cleaned === '/admin' ||
    cleaned.startsWith('/admin/') ||
    cleaned.startsWith('/verify-checklist/')
  );
}

function renderPortalRoute(pathname: string) {
  const cleaned = pathname.replace(/\/+$/, '') || '/';

  if (cleaned.startsWith('/verify-checklist/')) {
    const documentCode = decodeURIComponent(cleaned.slice('/verify-checklist/'.length));
    return <VerifyChecklistPage documentCode={documentCode} />;
  }

  if (cleaned === '/admin' || cleaned === '/admin/couriers') {
    return <AdminCourierPage />;
  }

  if (cleaned === '/courier/register') {
    return <CourierRegisterPage />;
  }
  if (cleaned === '/courier/verify') {
    return <CourierVerifyPage />;
  }
  if (cleaned === '/courier/dashboard') {
    return <CourierDashboardPage />;
  }
  if (cleaned === '/courier/orders') {
    return <CourierOrdersPage />;
  }
  if (cleaned === '/courier/profile') {
    return <CourierProfilePage />;
  }
  if (cleaned === '/courier/checklist') {
    return <CourierChecklistPage />;
  }

  const pdfMatch = cleaned.match(/^\/courier\/checklist\/([^/]+)\/pdf$/);
  if (pdfMatch) {
    return <CourierPdfPage orderId={decodeURIComponent(pdfMatch[1])} />;
  }

  const checklistMatch = cleaned.match(/^\/courier\/checklist\/([^/]+)$/);
  if (checklistMatch) {
    return <CourierChecklistPage orderId={decodeURIComponent(checklistMatch[1])} />;
  }

  // /courier and /courier/login default to CourierLoginPage
  return <CourierLoginPage />;
}

function AppShell() {
  const { language, t } = useLanguage();
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [search, setSearch] = useState<string>(() => window.location.search);

  const portalActive = isPortalPathname(pathname);

  useEffect(() => {
    if (!portalActive) {
      applyRouteSeo(route, language, t);
    } else if (pathname.startsWith('/verify-checklist/')) {
      document.title = 'Verifikasi Dokumen Checklist · PickupMe Laundry';
    } else if (pathname.startsWith('/admin')) {
      document.title = 'Admin Kurir · PickupMe Laundry';
    } else {
      document.title = 'PickupMe Courier Portal';
    }
  }, [portalActive, pathname, route, language, t]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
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

      setPathname(nextPath);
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

  if (portalActive) {
    return renderPortalRoute(pathname);
  }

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
