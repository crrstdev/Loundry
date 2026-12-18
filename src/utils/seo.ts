import type { AppRoute } from '../components/Header';
import { siteConfig } from '../config/siteConfig';

interface PageSeoMeta {
  title: string;
  description: string;
}

const ROUTE_SEO_MAP: Record<AppRoute, PageSeoMeta> = {
  '/': {
    title: 'PickupMe Laundry – Laundry Antar Jemput Malang Kota',
    description:
      'Jasa cuci pakaian dan laundry antar-jemput modern khusus wilayah Malang Kota. Jadwalkan penjemputan praktis bersama PickupMe Laundry.',
  },
  '/services': {
    title: 'Layanan Laundry Malang Kota – PickupMe Laundry',
    description:
      'Pilihan layanan Wash & Fold, Ironing, Dry Cleaning, Express Laundry, Bedding & Linen, dan Special Garment Care di Malang Kota.',
  },
  '/about-us': {
    title: 'Tentang Kami – PickupMe Laundry Malang Kota',
    description:
      'Kenali cerita, visi, misi, dan komitmen PickupMe Laundry dalam menghadirkan layanan laundry antar-jemput terpercaya di Malang Kota.',
  },
  '/contact': {
    title: 'Hubungi Kami – PickupMe Laundry Malang Kota',
    description:
      'Hubungi PickupMe Laundry melalui WhatsApp, Instagram, atau formulir pesan untuk layanan pickup laundry di area Malang Kota.',
  },
  '/booking': {
    title: 'Booking Laundry Antar Jemput – PickupMe Laundry',
    description:
      'Formulir jadwal penjemputan dan pengantaran laundry khusus wilayah Malang Kota dengan konfirmasi otomatis melalui WhatsApp.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy – PickupMe Laundry',
    description:
      'Kebijakan privasi pengelolaan data pelanggan pemesanan layanan antar-jemput PickupMe Laundry di Malang Kota.',
  },
  '/terms-conditions': {
    title: 'Terms & Conditions – PickupMe Laundry',
    description:
      'Syarat dan ketentuan layanan penjemputan, pencucian, dan pengantaran pakaian PickupMe Laundry di wilayah Malang Kota.',
  },
};

export function applyRouteSeo(route: AppRoute): void {
  const meta = ROUTE_SEO_MAP[route] ?? ROUTE_SEO_MAP['/'];
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('content', content);
    }
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const currentUrl = `${window.location.origin}${route}`;
  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute('content', currentUrl);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', currentUrl);

  // Sync LocalBusiness JSON-LD with current siteConfig
  const ldScript = document.querySelector('script[type="application/ld+json"]');
  if (ldScript) {
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteConfig.brandName,
      description: meta.description,
      url: currentUrl,
      telephone: `+${siteConfig.whatsapp.number}`,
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
        streetAddress: siteConfig.location.officialAddress || 'Malang Kota',
        addressLocality: 'Malang',
        addressRegion: 'Jawa Timur',
        addressCountry: 'ID',
      },
      openingHours: 'Mo-Su 07:00-20:00',
      priceRange: 'Hubungi Kami',
    });
  }
}
