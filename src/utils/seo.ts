import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';
import type { SupportedLanguage, TranslationDict } from '../contexts/LanguageContext';

function getRouteSeo(route: AppRoute, dict: TranslationDict) {
  switch (route) {
    case '/services':
      return dict.seo.services;
    case '/pricing':
      return dict.seo.pricing;
    case '/how-it-works':
      return dict.seo.howItWorks;
    case '/about':
      return dict.seo.about;
    case '/contact':
      return dict.seo.contact;
    case '/booking':
      return dict.seo.booking;
    case '/faq':
      return dict.seo.faq;
    case '/privacy-policy':
      return dict.seo.privacy;
    case '/terms-and-conditions':
      return dict.seo.terms;
    case '/cancellation-policy':
      return dict.seo.cancellation;
    case '/':
    default:
      return dict.seo.home;
  }
}

export function applyRouteSeo(
  route: AppRoute,
  language: SupportedLanguage,
  dict: TranslationDict
): void {
  const meta = getRouteSeo(route, dict);
  document.documentElement.lang = language;
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:locale"]', language === 'en' ? 'en_US' : 'id_ID');
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const canonicalUrl = `https://${siteConfig.domain}${route}`;
  setMeta('meta[property="og:url"]', canonicalUrl);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', canonicalUrl);
  }

  // Ensure dynamic hreflang alternates exist for id, en, and x-default
  const setAlternateLink = (hreflang: string, href: string) => {
    let link = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  };

  setAlternateLink('id', canonicalUrl);
  setAlternateLink('en', `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=en`);
  setAlternateLink('x-default', canonicalUrl);

  const ldScript = document.querySelector('script[type="application/ld+json"]');
  if (ldScript) {
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteConfig.brandName,
      url: canonicalUrl,
      inLanguage: language,
      telephone: `+${siteConfig.whatsapp.number}`,
      sameAs: [siteConfig.social.instagramUrl],
      description: meta.description,
      areaServed: {
        '@type': 'City',
        name: 'Malang Kota',
        containedInPlace: {
          '@type': 'State',
          name: 'Jawa Timur',
        },
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: siteConfig.location.officialOutletAddress || 'Malang Kota',
        addressLocality: 'Malang',
        addressRegion: 'Jawa Timur',
        addressCountry: 'ID',
      },
      openingHours: 'Mo-Su 07:00-20:00',
      priceRange: 'Rp 8.000 - Rp 37.000',
    });
  }
}
