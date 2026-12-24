declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

/**
 * Loads Google Analytics 4 only when a valid measurement ID is configured via
 * VITE_GA_MEASUREMENT_ID. Never sends PII, WhatsApp message contents, or customer addresses.
 */
export function initOptionalAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) {
    return;
  }

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

export function trackPageView(pagePath: string, pageTitle: string): void {
  if (typeof window === 'undefined' || !window.gtag) return;
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (!measurementId) return;
  window.gtag('event', 'page_view', {
    page_path: pagePath.split('?')[0],
    page_title: pageTitle,
  });
}

export function trackSafeEvent(
  eventName: 'whatsapp_click' | 'booking_click' | 'pricing_view' | 'article_read',
  params?: { location?: string; service?: string; slug?: string }
): void {
  if (typeof window === 'undefined' || !window.gtag) return;
  const safePayload: Record<string, string> = {};
  if (params?.location) safePayload.location = params.location.slice(0, 60);
  if (params?.service) safePayload.service = params.service.slice(0, 60);
  if (params?.slug) safePayload.slug = params.slug.slice(0, 80);
  window.gtag('event', eventName, safePayload);
}
