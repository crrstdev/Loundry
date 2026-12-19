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
      'PickupMe Laundry Malang: layanan laundry pickup delivery modern khusus wilayah Malang Kota. Dijemput, dicuci bersih, diantar wangi ke depan pintu Anda.',
  },
  '/about-us': {
    title: 'About Us – PickupMe Laundry Malang Kota',
    description:
      'More than laundry. More time for life. Kenali cerita, misi, dan komitmen PickupMe Laundry melayani masyarakat Malang Kota.',
  },
  '/contact': {
    title: 'Contact Us – PickupMe Laundry Malang Kota',
    description:
      'Hubungi PickupMe Laundry melalui WhatsApp, Instagram @pickupmelaundry.mlg, atau kunjungi area layanan Malang Kota kami.',
  },
  '/booking': {
    title: 'Book Your Pickup – PickupMe Laundry Malang',
    description:
      'Jadwalkan penjemputan laundry antar-jemput khusus wilayah Malang Kota dengan konfirmasi cepat langsung ke WhatsApp resmi PickupMe Laundry.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy – PickupMe Laundry',
    description:
      'Kebijakan privasi pengelolaan data pemesanan layanan antar-jemput PickupMe Laundry di Malang Kota.',
  },
  '/terms-conditions': {
    title: 'Terms & Conditions – PickupMe Laundry',
    description:
      'Syarat dan ketentuan layanan penjemputan, pencucian, dan pengantaran PickupMe Laundry di Malang Kota.',
  },
};

export function applyRouteSeo(route: AppRoute): void {
  const meta = ROUTE_SEO_MAP[route] ?? ROUTE_SEO_MAP['/'];
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  const canonicalUrl = `https://${siteConfig.domain}${route}`;
  setMeta('meta[property="og:url"]', canonicalUrl);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', canonicalUrl);
  }

  const ldScript = document.querySelector('script[type="application/ld+json"]');
  if (ldScript) {
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteConfig.brandName,
      url: canonicalUrl,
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
      priceRange: 'Rp 6.000 - Rp 25.000',
    });
  }
}
