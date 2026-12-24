import type { SupportedLanguage, TranslationDict } from '../contexts/LanguageContext';
import { trackPageView } from './analytics';
import { resolveSeoForRequest } from './seoSchemas';

function setMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string, hreflang?: string): void {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeo(
  pathname: string,
  language: SupportedLanguage,
  _dict?: TranslationDict,
  search = ''
): void {
  const meta = resolveSeoForRequest(pathname, search, language);

  document.documentElement.lang = meta.lang;
  document.title = meta.title;

  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'robots', meta.robots);
  setMetaTag('property', 'og:type', meta.ogType);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:locale', meta.lang === 'en' ? 'en_US' : 'id_ID');
  setMetaTag('property', 'og:locale:alternate', meta.lang === 'en' ? 'id_ID' : 'en_US');
  setMetaTag('property', 'og:url', meta.canonicalUrl);
  setMetaTag('property', 'og:image', meta.ogImage);
  setMetaTag('property', 'og:image:alt', meta.ogImageAlt);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', meta.ogImage);

  setLinkTag('canonical', meta.canonicalUrl);

  // Sync hreflang alternates cleanly
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  for (const alt of meta.hreflangs) {
    setLinkTag('alternate', alt.href, alt.hreflang);
  }

  // Replace all managed JSON-LD scripts cleanly
  document.querySelectorAll('script[type="application/ld+json"]').forEach((node) => node.remove());
  for (const block of meta.jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.seoManaged = 'true';
    script.textContent = JSON.stringify(block);
    document.head.appendChild(script);
  }

  trackPageView(pathname, meta.title);
}
