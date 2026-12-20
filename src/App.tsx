import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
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

const AdminCourierPage = lazy(() =>
  import('./pages/AdminCourierPage').then((m) => ({ default: m.AdminCourierPage }))
);
const VerifyChecklistPage = lazy(() =>
  import('./pages/VerifyChecklistPage').then((m) => ({ default: m.VerifyChecklistPage }))
);
const CourierChecklistPage = lazy(() =>
  import('./pages/courier/CourierChecklistPage').then((m) => ({ default: m.CourierChecklistPage }))
);
const CourierDashboardPage = lazy(() =>
  import('./pages/courier/CourierDashboardPage').then((m) => ({ default: m.CourierDashboardPage }))
);
const CourierLoginPage = lazy(() =>
  import('./pages/courier/CourierLoginPage').then((m) => ({ default: m.CourierLoginPage }))
);
const CourierOrdersPage = lazy(() =>
  import('./pages/courier/CourierOrdersPage').then((m) => ({ default: m.CourierOrdersPage }))
);
const CourierPdfPage = lazy(() =>
  import('./pages/courier/CourierPdfPage').then((m) => ({ default: m.CourierPdfPage }))
);
const CourierProfilePage = lazy(() =>
  import('./pages/courier/CourierProfilePage').then((m) => ({ default: m.CourierProfilePage }))
);
const CourierRegisterPage = lazy(() =>
  import('./pages/courier/CourierRegisterPage').then((m) => ({ default: m.CourierRegisterPage }))
);
const CourierVerifyPage = lazy(() =>
  import('./pages/courier/CourierVerifyPage').then((m) => ({ default: m.CourierVerifyPage }))
);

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

  let view = <CourierLoginPage />;
  if (cleaned.startsWith('/verify-checklist/')) {
    const documentCode = decodeURIComponent(cleaned.slice('/verify-checklist/'.length));
    view = <VerifyChecklistPage documentCode={documentCode} />;
  } else if (cleaned === '/admin' || cleaned === '/admin/couriers') {
    view = <AdminCourierPage />;
  } else if (cleaned === '/courier/register') {
    view = <CourierRegisterPage />;
  } else if (cleaned === '/courier/verify') {
    view = <CourierVerifyPage />;
  } else if (cleaned === '/courier/dashboard') {
    view = <CourierDashboardPage />;
  } else if (cleaned === '/courier/orders') {
    view = <CourierOrdersPage />;
  } else if (cleaned === '/courier/profile') {
    view = <CourierProfilePage />;
  } else if (cleaned === '/courier/checklist') {
    view = <CourierChecklistPage />;
  } else {
    const pdfMatch = cleaned.match(/^\/courier\/checklist\/([^/]+)\/pdf$/);
    if (pdfMatch) {
      view = <CourierPdfPage orderId={decodeURIComponent(pdfMatch[1])} />;
    } else {
      const checklistMatch = cleaned.match(/^\/courier\/checklist\/([^/]+)$/);
      if (checklistMatch) {
        view = <CourierChecklistPage orderId={decodeURIComponent(checklistMatch[1])} />;
      }
    }
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F8] flex items-center justify-center text-sm font-semibold text-[#32143F]">
          Memuat halaman...
        </div>
      }
    >
      {view}
    </Suspense>
  );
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
