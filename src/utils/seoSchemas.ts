import {
  additionalFees,
  orderedLaundryServices,
} from '../config/pricingConfig';
import {
  BUSINESS_IDENTITY,
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_OG_IMAGE_PATH,
  NOT_FOUND_SEO,
  PUBLIC_ROUTES,
  buildCanonicalUrl,
  buildHreflangAlternates,
  findPublicRouteSeo,
  hasNoindexBookingParams,
  isPrivateNoindexPath,
  normalizeCleanPath,
  type SupportedLang,
} from '../config/seoConfig';
import { BLOG_ARTICLES, findBlogArticleBySlug, getBlogPath } from '../data/blogArticles';

export interface ResolvedSeoMeta {
  statusCode: number;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  lang: SupportedLang;
  hreflangs: Array<{ hreflang: string; href: string }>;
  jsonLd: Array<Record<string, unknown>>;
  noscriptHeading: string;
  noscriptSummary: string;
  isNotFound: boolean;
}

const HOMEPAGE_FAQ_SCHEMA_ITEMS = {
  id: [
    {
      question: 'Bagaimana cara booking laundry?',
      answer:
        'Buka halaman Pesan Sekarang, pilih layanan yang tersedia, masukkan jumlah cucian untuk melihat estimasi biaya, lalu lengkapi alamat di Malang Kota untuk dikirim ke WhatsApp resmi PickupMe Laundry.',
    },
    {
      question: 'Berapa biaya antar-jemput?',
      answer:
        'Biaya Pickup & Delivery PP adalah Rp10.000 ditambah Biaya Layanan Rp2.500 per transaksi (total Rp12.500) bersifat tetap untuk seluruh area Malang Kota.',
    },
    {
      question: 'Apakah melayani seluruh wilayah Malang?',
      answer:
        'Saat ini PickupMe Laundry khusus melayani wilayah administratif Malang Kota saja: Klojen, Blimbing, Lowokwaru, Sukun, dan Kedungkandang.',
    },
    {
      question: 'Apakah pakaian dipisahkan berdasarkan pelanggan?',
      answer:
        'Ya. Setiap pesanan pelanggan dicuci secara terpisah dan dicatat menggunakan checklist agar tidak tertukar.',
    },
  ],
  en: [
    {
      question: 'How do I book a laundry pickup?',
      answer:
        'Open the Book Now page, select an available service, enter your load size to estimate the cost, and complete your Malang City address to confirm on official WhatsApp.',
    },
    {
      question: 'How much is pickup and delivery?',
      answer:
        'Round-trip Pickup & Delivery is Rp10.000 plus a Rp2.500 Service Fee per transaction (Rp12.500 total), flat across Malang City.',
    },
    {
      question: 'Do you serve all of Malang?',
      answer:
        'PickupMe Laundry serves administrative Malang City only: Klojen, Blimbing, Lowokwaru, Sukun, and Kedungkandang.',
    },
    {
      question: 'Are clothes washed separately per customer?',
      answer:
        'Yes. Every order is washed separately and logged on a handover checklist so garments never mix.',
    },
  ],
};

function buildOrganizationAndBusinessNodes(): Array<Record<string, unknown>> {
  const sameAs: string[] = [BUSINESS_IDENTITY.instagramUrl];
  if (BUSINESS_IDENTITY.googleBusinessProfileUrl) {
    sameAs.push(BUSINESS_IDENTITY.googleBusinessProfileUrl);
  }

  // Only include locality, region, and country (never invent or expose a streetAddress unless verified storefront).
  const address: Record<string, string> = {
    '@type': 'PostalAddress',
    addressLocality: 'Malang',
    addressRegion: BUSINESS_IDENTITY.serviceRegion,
    addressCountry: BUSINESS_IDENTITY.countryCode,
  };
  if (BUSINESS_IDENTITY.officialOutletStreetAddress) {
    address.streetAddress = BUSINESS_IDENTITY.officialOutletStreetAddress;
  }

  const orgNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${CANONICAL_ORIGIN}/#organization`,
    name: BUSINESS_IDENTITY.brandName,
    alternateName: BUSINESS_IDENTITY.alternateNames,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/favicon.svg`,
    telephone: BUSINESS_IDENTITY.whatsappE164,
    sameAs,
  };

  // Deliberately omit openingHoursSpecification, aggregateRating, review, and unverified streetAddress.
  const localBusinessNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'DryCleaningOrLaundry',
    '@id': `${CANONICAL_ORIGIN}/#business`,
    name: BUSINESS_IDENTITY.brandName,
    alternateName: BUSINESS_IDENTITY.alternateNames,
    url: `${CANONICAL_ORIGIN}/`,
    image: `${CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`,
    telephone: BUSINESS_IDENTITY.whatsappE164,
    priceRange: BUSINESS_IDENTITY.priceRange,
    address,
    areaServed: [
      {
        '@type': 'City',
        name: BUSINESS_IDENTITY.serviceAreaCountryLabel,
      },
      ...BUSINESS_IDENTITY.districts.map((district) => ({
        '@type': 'AdministrativeArea',
        name: `${district}, ${BUSINESS_IDENTITY.serviceAreaName}`,
        containedInPlace: {
          '@type': 'City',
          name: BUSINESS_IDENTITY.serviceAreaCountryLabel,
        },
      })),
    ],
    sameAs,
  };

  const websiteNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    name: BUSINESS_IDENTITY.brandName,
    url: `${CANONICAL_ORIGIN}/`,
    inLanguage: ['id', 'en'],
    publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
  };

  return [orgNode, localBusinessNode, websiteNode];
}

function buildWebPageNode(
  title: string,
  description: string,
  canonicalUrl: string,
  lang: SupportedLang
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    name: title,
    description,
    url: canonicalUrl,
    inLanguage: lang,
    isPartOf: { '@id': `${CANONICAL_ORIGIN}/#website` },
    about: { '@id': `${CANONICAL_ORIGIN}/#business` },
  };
}

function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>,
  lang: SupportedLang
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, lang),
    })),
  };
}

function buildSingleServiceSchema(
  serviceIds: string[],
  schemaName: string,
  schemaDescription: string,
  canonicalUrl: string,
  lang: SupportedLang
): Record<string, unknown> {
  const matched = orderedLaundryServices.filter(
    (s) => serviceIds.includes(s.id) && s.available && s.price !== null
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: schemaName,
    description: schemaDescription,
    url: canonicalUrl,
    serviceType: schemaName,
    provider: { '@id': `${CANONICAL_ORIGIN}/#business` },
    areaServed: {
      '@type': 'City',
      name: BUSINESS_IDENTITY.serviceAreaCountryLabel,
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: schemaName,
      itemListElement: matched.map((service) => ({
        '@type': 'Offer',
        price: service.price,
        priceCurrency: 'IDR',
        unitText: service.unit === 'kg' ? 'kg' : 'item',
        description:
          lang === 'en'
            ? `Excludes flat round-trip pickup & delivery Rp${additionalFees.pickupDelivery.toLocaleString('id-ID')} and service fee Rp${additionalFees.serviceFee.toLocaleString('id-ID')}.`
            : `Belum termasuk Pickup & Delivery PP Rp${additionalFees.pickupDelivery.toLocaleString('id-ID')} dan Biaya Layanan Rp${additionalFees.serviceFee.toLocaleString('id-ID')}.`,
      })),
    },
  };
}

function buildServicesSchema(lang: SupportedLang): Record<string, unknown> {
  const namesId: Record<string, string> = {
    'laundry-kiloan': 'Laundry Kiloan Malang Kota',
    'cuci-dan-setrika': 'Cuci dan Setrika Malang Kota',
    'bed-cover': 'Laundry Bed Cover Malang Kota',
    sprei: 'Laundry Sprei Malang Kota',
    'setrika-saja': 'Jasa Setrika Malang Kota',
  };
  const namesEn: Record<string, string> = {
    'laundry-kiloan': 'Laundry by Weight Malang City',
    'cuci-dan-setrika': 'Wash and Iron Malang City',
    'bed-cover': 'Bed Cover Laundry Malang City',
    sprei: 'Bedsheets Laundry Malang City',
    'setrika-saja': 'Ironing Only Service Malang City',
  };

  const urlMap: Record<string, string> = {
    'laundry-kiloan': `${CANONICAL_ORIGIN}/laundry-kiloan`,
    'cuci-dan-setrika': `${CANONICAL_ORIGIN}/cuci-setrika`,
    'setrika-saja': `${CANONICAL_ORIGIN}/cuci-setrika`,
    'bed-cover': `${CANONICAL_ORIGIN}/laundry-bed-cover-sprei`,
    sprei: `${CANONICAL_ORIGIN}/laundry-bed-cover-sprei`,
  };

  const available = orderedLaundryServices.filter((s) => s.available && s.price !== null);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: lang === 'en' ? 'PickupMe Laundry Services' : 'Layanan PickupMe Laundry Malang Kota',
    itemListElement: available.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: (lang === 'en' ? namesEn : namesId)[service.id] || service.id,
        url: urlMap[service.id] || `${CANONICAL_ORIGIN}/layanan`,
        provider: { '@id': `${CANONICAL_ORIGIN}/#business` },
        areaServed: {
          '@type': 'City',
          name: BUSINESS_IDENTITY.serviceAreaCountryLabel,
        },
        offers: {
          '@type': 'Offer',
          price: service.price,
          priceCurrency: 'IDR',
          unitText: service.unit === 'kg' ? 'kg' : 'item',
          description:
            lang === 'en'
              ? `Excludes flat round-trip pickup & delivery Rp${additionalFees.pickupDelivery.toLocaleString('id-ID')} and service fee Rp${additionalFees.serviceFee.toLocaleString('id-ID')}.`
              : `Belum termasuk Pickup & Delivery PP Rp${additionalFees.pickupDelivery.toLocaleString('id-ID')} dan Biaya Layanan Rp${additionalFees.serviceFee.toLocaleString('id-ID')}.`,
        },
      },
    })),
  };
}

export function buildFaqSchema(
  items: Array<{ question: string; answer: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function resolveSeoForRequest(
  pathname: string,
  search = '',
  explicitLang?: SupportedLang
): ResolvedSeoMeta {
  const cleaned = normalizeCleanPath(pathname);
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const lang: SupportedLang =
    explicitLang || (params.get('lang') === 'en' ? 'en' : 'id');

  // Private portals, courier/admin routes, verification docs
  if (isPrivateNoindexPath(cleaned)) {
    const portalTitle = cleaned.startsWith('/admin')
      ? 'Admin Portal · PickupMe Laundry'
      : cleaned.startsWith('/verify-checklist')
      ? 'Verifikasi Dokumen Checklist · PickupMe Laundry'
      : 'PickupMe Courier Portal';
    return {
      statusCode: 200,
      title: portalTitle,
      description: 'Portal internal operasional PickupMe Laundry.',
      canonicalUrl: `${CANONICAL_ORIGIN}${cleaned}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      lang: 'id',
      hreflangs: [],
      jsonLd: [],
      noscriptHeading: portalTitle,
      noscriptSummary: 'Halaman portal internal operasional PickupMe Laundry.',
      isNotFound: false,
    };
  }

  // Blog article detail route (/blog/:slug)
  if (cleaned.startsWith('/blog/')) {
    const slug = cleaned.slice('/blog/'.length);
    const article = slug && !slug.includes('/') ? findBlogArticleBySlug(slug) : undefined;
    if (article) {
      const content = article[lang];
      const canonicalUrl = buildCanonicalUrl(getBlogPath(article.slug), lang);
      const imageUrl = `${CANONICAL_ORIGIN}${article.imageUrlPath}`;
      return {
        statusCode: 200,
        title: content.metaTitle,
        description: content.metaDescription,
        canonicalUrl,
        robots: 'index, follow',
        ogType: 'article',
        ogImage: imageUrl,
        ogImageAlt: content.imageAlt,
        lang,
        hreflangs: buildHreflangAlternates(getBlogPath(article.slug)),
        jsonLd: [
          ...buildOrganizationAndBusinessNodes(),
          buildWebPageNode(content.metaTitle, content.metaDescription, canonicalUrl, lang),
          buildBreadcrumbSchema(
            [
              { name: lang === 'en' ? 'Home' : 'Beranda', path: '/' },
              { name: 'Blog', path: '/blog' },
              { name: content.title, path: getBlogPath(article.slug) },
            ],
            lang
          ),
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: content.title,
            description: content.metaDescription,
            image: [imageUrl],
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            inLanguage: lang,
            author: {
              '@type': 'Organization',
              name: article.authorName,
              url: `${CANONICAL_ORIGIN}/`,
            },
            publisher: { '@id': `${CANONICAL_ORIGIN}/#organization` },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${canonicalUrl}#webpage`,
            },
          },
        ],
        noscriptHeading: content.title,
        noscriptSummary: `${content.excerpt} ${content.intro[0] ?? ''}`.trim(),
        isNotFound: false,
      };
    }
  }

  // Known public routes
  const entry = findPublicRouteSeo(cleaned);
  if (entry) {
    const localized = entry[lang];
    const hasTxParams = hasNoindexBookingParams(cleaned, search);
    const canonicalUrl = buildCanonicalUrl(entry.path, lang);
    const jsonLd: Array<Record<string, unknown>> = [
      ...buildOrganizationAndBusinessNodes(),
      buildWebPageNode(localized.title, localized.description, canonicalUrl, lang),
    ];

    const isServiceDetail =
      entry.path === '/laundry-kiloan' ||
      entry.path === '/cuci-setrika' ||
      entry.path === '/laundry-bed-cover-sprei';

    if (isServiceDetail) {
      jsonLd.push(
        buildBreadcrumbSchema(
          [
            { name: lang === 'en' ? 'Home' : 'Beranda', path: '/' },
            { name: lang === 'en' ? 'Services' : 'Layanan', path: '/layanan' },
            { name: localized.breadcrumb, path: entry.path },
          ],
          lang
        )
      );
    } else if (entry.path !== '/') {
      jsonLd.push(
        buildBreadcrumbSchema(
          [
            { name: lang === 'en' ? 'Home' : 'Beranda', path: '/' },
            { name: localized.breadcrumb, path: entry.path },
          ],
          lang
        )
      );
    }

    if (entry.path === '/layanan' || entry.path === '/harga') {
      jsonLd.push(buildServicesSchema(lang));
    }

    if (entry.path === '/laundry-kiloan') {
      jsonLd.push(
        buildSingleServiceSchema(
          ['laundry-kiloan'],
          lang === 'en' ? 'Laundry by Weight Malang City' : 'Laundry Kiloan Malang Kota',
          localized.description,
          canonicalUrl,
          lang
        )
      );
    } else if (entry.path === '/cuci-setrika') {
      jsonLd.push(
        buildSingleServiceSchema(
          ['cuci-dan-setrika', 'setrika-saja'],
          lang === 'en' ? 'Wash and Iron Service Malang City' : 'Jasa Cuci Setrika Malang Kota',
          localized.description,
          canonicalUrl,
          lang
        )
      );
    } else if (entry.path === '/laundry-bed-cover-sprei') {
      jsonLd.push(
        buildSingleServiceSchema(
          ['bed-cover', 'sprei'],
          lang === 'en' ? 'Bed Cover and Bedsheet Laundry Malang City' : 'Laundry Bed Cover dan Sprei Malang Kota',
          localized.description,
          canonicalUrl,
          lang
        )
      );
    }

    if (entry.path === '/' || entry.path === '/faq') {
      jsonLd.push(buildFaqSchema(HOMEPAGE_FAQ_SCHEMA_ITEMS[lang]));
    }

    return {
      statusCode: 200,
      title: localized.title,
      description: localized.description,
      canonicalUrl,
      robots: hasTxParams ? 'noindex, nofollow' : 'index, follow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      lang,
      hreflangs: hasTxParams ? [] : buildHreflangAlternates(entry.path),
      jsonLd: hasTxParams ? [] : jsonLd,
      noscriptHeading: localized.noscriptHeading,
      noscriptSummary: localized.noscriptSummary,
      isNotFound: false,
    };
  }

  // Unknown URL -> Real HTTP 404 + noindex
  const notFoundCopy = NOT_FOUND_SEO[lang];
  return {
    statusCode: 404,
    title: notFoundCopy.title,
    description: notFoundCopy.description,
    canonicalUrl: `${CANONICAL_ORIGIN}${cleaned}`,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: `${CANONICAL_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    lang,
    hreflangs: [],
    jsonLd: [],
    noscriptHeading: notFoundCopy.title,
    noscriptSummary: notFoundCopy.description,
    isNotFound: true,
  };
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function generateRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /assets/',
    'Allow: /src/assets/',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /courier',
    'Disallow: /courier/',
    'Disallow: /verify-checklist/',
    'Disallow: /*?*orderId=',
    'Disallow: /*?*token=',
    'Disallow: /*?*invoice=',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

export function generateSitemapIndexXml(): string {
  const latestPageMod = PUBLIC_ROUTES.reduce(
    (max, r) => (r.lastmod > max ? r.lastmod : max),
    '2026-12-01'
  );
  const latestBlogMod = BLOG_ARTICLES.reduce(
    (max, a) => (a.updatedAt > max ? a.updatedAt : max),
    '2026-12-01'
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <sitemap>',
    `    <loc>${CANONICAL_ORIGIN}/sitemap-pages.xml</loc>`,
    `    <lastmod>${escapeXml(latestPageMod)}</lastmod>`,
    '  </sitemap>',
    '  <sitemap>',
    `    <loc>${CANONICAL_ORIGIN}/sitemap-blog.xml</loc>`,
    `    <lastmod>${escapeXml(latestBlogMod)}</lastmod>`,
    '  </sitemap>',
    '</sitemapindex>',
    '',
  ].join('\n');
}

function renderUrlEntry(
  routePath: string,
  lastmod: string,
  changefreq: string,
  priority: string
): string {
  const idUrl = buildCanonicalUrl(routePath, 'id');
  const enUrl = buildCanonicalUrl(routePath, 'en');
  return [
    '  <url>',
    `    <loc>${escapeXml(idUrl)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    `    <xhtml:link rel="alternate" hreflang="id" href="${escapeXml(idUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(idUrl)}" />`,
    `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
    `    <priority>${escapeXml(priority)}</priority>`,
    '  </url>',
  ].join('\n');
}

export function generatePagesSitemapXml(): string {
  const entries = PUBLIC_ROUTES.map((route) =>
    renderUrlEntry(route.path, route.lastmod, route.changefreq, route.priority)
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function generateBlogSitemapXml(): string {
  const entries = BLOG_ARTICLES.map((article) =>
    renderUrlEntry(getBlogPath(article.slug), article.updatedAt, 'monthly', '0.7')
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Injects route-specific <html lang>, <title>, meta description, robots, canonical,
 * hreflang alternates, OpenGraph/Twitter cards, optional GSC verification tag,
 * JSON-LD structured data, and concise semantic <noscript> content directly into HTML.
 */
export function injectSeoIntoHtml(
  htmlTemplate: string,
  meta: ResolvedSeoMeta,
  googleSiteVerification?: string
): string {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(meta.canonicalUrl);
  const safeOgImage = escapeHtmlAttr(meta.ogImage);
  const safeOgImageAlt = escapeHtmlAttr(meta.ogImageAlt);
  const safeRobots = escapeHtmlAttr(meta.robots);

  const hreflangTags = meta.hreflangs
    .map(
      (alt) =>
        `    <link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
    )
    .join('\n');

  const gscTag =
    googleSiteVerification && /^[A-Za-z0-9_-]{10,128}$/.test(googleSiteVerification.trim())
      ? `    <meta name="google-site-verification" content="${escapeHtmlAttr(googleSiteVerification.trim())}" />\n`
      : '';

  const jsonLdTags = meta.jsonLd
    .map((obj) => {
      const safeJson = JSON.stringify(obj).replace(/</g, '\\u003c');
      return `    <script type="application/ld+json" data-seo-managed="true">${safeJson}</script>`;
    })
    .join('\n');

  const headBlock = [
    `    <title>${safeTitle}</title>`,
    `    <meta name="description" content="${safeDesc}" />`,
    `    <meta name="robots" content="${safeRobots}" />`,
    `    <link rel="canonical" href="${safeCanonical}" />`,
    hreflangTags,
    `    <meta property="og:type" content="${meta.ogType}" />`,
    `    <meta property="og:locale" content="${meta.lang === 'en' ? 'en_US' : 'id_ID'}" />`,
    `    <meta property="og:locale:alternate" content="${meta.lang === 'en' ? 'id_ID' : 'en_US'}" />`,
    `    <meta property="og:site_name" content="${escapeHtmlAttr(BUSINESS_IDENTITY.brandName)}" />`,
    `    <meta property="og:url" content="${safeCanonical}" />`,
    `    <meta property="og:title" content="${safeTitle}" />`,
    `    <meta property="og:description" content="${safeDesc}" />`,
    `    <meta property="og:image" content="${safeOgImage}" />`,
    `    <meta property="og:image:alt" content="${safeOgImageAlt}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${safeTitle}" />`,
    `    <meta name="twitter:description" content="${safeDesc}" />`,
    `    <meta name="twitter:image" content="${safeOgImage}" />`,
    gscTag.trimEnd(),
    jsonLdTags,
  ]
    .filter(Boolean)
    .join('\n');

  let updated = htmlTemplate.replace(
    /<html\s+lang="[^"]*">/i,
    `<html lang="${meta.lang}">`
  );

  // Replace managed SEO block marked by HTML comments, falling back to </head> injection
  const markerRegex = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
  if (markerRegex.test(updated)) {
    updated = updated.replace(
      markerRegex,
      `<!-- SEO_HEAD_START -->\n${headBlock}\n    <!-- SEO_HEAD_END -->`
    );
  } else {
    updated = updated.replace('</head>', `${headBlock}\n  </head>`);
  }

  const noscriptBlock = `<!-- SEO_NOSCRIPT_START --><noscript><main style="max-width:720px;margin:2rem auto;padding:1.5rem;font-family:sans-serif;color:#32143F;"><h1>${escapeHtmlAttr(meta.noscriptHeading)}</h1><p>${escapeHtmlAttr(meta.noscriptSummary)}</p><nav aria-label="Navigasi Utama"><a href="/">Beranda</a> · <a href="/layanan">Layanan</a> · <a href="/laundry-kiloan">Laundry Kiloan</a> · <a href="/cuci-setrika">Cuci Setrika</a> · <a href="/laundry-bed-cover-sprei">Bed Cover &amp; Sprei</a> · <a href="/harga">Harga</a> · <a href="/how-it-works">Cara Kerja</a> · <a href="/blog">Blog</a> · <a href="/faq">FAQ</a> · <a href="/tentang-kami">Tentang Kami</a> · <a href="/kontak">Kontak</a> · <a href="/booking">Pesan Laundry</a></nav></main></noscript><!-- SEO_NOSCRIPT_END -->`;

  const noscriptRegex = /<!-- SEO_NOSCRIPT_START -->[\s\S]*?<!-- SEO_NOSCRIPT_END -->/;
  if (noscriptRegex.test(updated)) {
    updated = updated.replace(noscriptRegex, noscriptBlock);
  }

  return updated;
}
