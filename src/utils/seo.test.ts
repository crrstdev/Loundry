import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_IDENTITY,
  CANONICAL_ORIGIN,
  PUBLIC_ROUTES,
  REDIRECT_ROUTES,
} from '../config/seoConfig';
import { BLOG_ARTICLES } from '../data/blogArticles';
import {
  generateBlogSitemapXml,
  generatePagesSitemapXml,
  generateRobotsTxt,
  generateSitemapIndexXml,
  injectSeoIntoHtml,
  resolveSeoForRequest,
} from './seoSchemas';

test('all public routes have unique ID and EN titles and descriptions', () => {
  const idTitles = new Set<string>();
  const enTitles = new Set<string>();
  const idDescs = new Set<string>();
  const enDescs = new Set<string>();

  for (const route of PUBLIC_ROUTES) {
    assert.ok(route.id.title.length >= 25 && route.id.title.length <= 75, `ID title length issue: ${route.path} (${route.id.title.length})`);
    assert.ok(route.en.title.length >= 25 && route.en.title.length <= 75, `EN title length issue: ${route.path} (${route.en.title.length})`);
    assert.ok(route.id.description.length >= 80 && route.id.description.length <= 185, `ID desc length issue: ${route.path} (${route.id.description.length})`);
    assert.ok(route.en.description.length >= 80 && route.en.description.length <= 185, `EN desc length issue: ${route.path} (${route.en.description.length})`);

    assert.equal(idTitles.has(route.id.title), false, `Duplicate ID title: ${route.id.title}`);
    assert.equal(enTitles.has(route.en.title), false, `Duplicate EN title: ${route.en.title}`);
    assert.equal(idDescs.has(route.id.description), false, `Duplicate ID description: ${route.path}`);
    assert.equal(enDescs.has(route.en.description), false, `Duplicate EN description: ${route.path}`);

    idTitles.add(route.id.title);
    enTitles.add(route.en.title);
    idDescs.add(route.id.description);
    enDescs.add(route.en.description);

    // No unproven superlative claims
    const combined = `${route.id.title} ${route.id.description}`.toLowerCase();
    for (const banned of ['terbaik', 'tercepat', 'termurah', 'nomor 1']) {
      assert.equal(combined.includes(banned), false, `Unproven claim "${banned}" found on ${route.path}`);
    }
  }
});

test('all 11 blog articles have unique slugs, metadata, dates, and alt text', () => {
  assert.equal(BLOG_ARTICLES.length, 11);
  const slugs = new Set<string>();
  const titlesId = new Set<string>();

  for (const article of BLOG_ARTICLES) {
    assert.match(article.slug, /^[a-z0-9-]+$/);
    assert.equal(slugs.has(article.slug), false, `Duplicate slug: ${article.slug}`);
    assert.equal(titlesId.has(article.id.metaTitle), false, `Duplicate blog title: ${article.id.metaTitle}`);
    assert.match(article.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(article.updatedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(article.id.imageAlt.length > 10);
    assert.ok(article.en.imageAlt.length > 10);
    assert.ok(article.imageWidth > 0 && article.imageHeight > 0);
    slugs.add(article.slug);
    titlesId.add(article.id.metaTitle);
  }
});

test('exact requested Indonesian SEO titles and meta descriptions are set', () => {
  assert.equal(
    resolveSeoForRequest('/').title,
    'Laundry Malang | Jasa Cuci dan Setrika Antar Jemput'
  );
  assert.equal(
    resolveSeoForRequest('/').description,
    'Butuh laundry di Malang? PickupMe Laundry melayani laundry kiloan, cuci setrika, bed cover, dan sprei dengan layanan antar jemput di area Malang Kota.'
  );
  assert.equal(
    resolveSeoForRequest('/layanan').title,
    'Layanan Laundry Malang | Cuci, Setrika dan Laundry Kiloan'
  );
  assert.equal(
    resolveSeoForRequest('/laundry-kiloan').title,
    'Laundry Kiloan Malang Mulai Rp8.000/Kg'
  );
  assert.equal(
    resolveSeoForRequest('/cuci-setrika').title,
    'Jasa Cuci Setrika Malang | PickupMe Laundry'
  );
  assert.equal(
    resolveSeoForRequest('/laundry-bed-cover-sprei').title,
    'Laundry Bed Cover dan Sprei Malang'
  );
  assert.equal(
    resolveSeoForRequest('/harga').title,
    'Daftar Harga Laundry Malang | Harga Laundry PickupMe'
  );
  assert.equal(
    resolveSeoForRequest('/tentang-kami').title,
    'Tentang Jasa Laundry PickupMe di Malang Kota'
  );
  assert.equal(
    resolveSeoForRequest('/kontak').title,
    'Kontak dan Pemesanan Laundry Malang | PickupMe'
  );
});

test('robots.txt allows public assets and blocks internal routes', () => {
  const txt = generateRobotsTxt();
  assert.ok(txt.includes('Allow: /assets/'));
  assert.ok(txt.includes('Allow: /src/assets/'));
  assert.ok(txt.includes('Disallow: /api/'));
  assert.ok(txt.includes('Disallow: /admin'));
  assert.ok(txt.includes('Disallow: /courier'));
  assert.ok(txt.includes('Disallow: /verify-checklist/'));
  assert.ok(txt.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`));
});

test('sitemaps are valid XML with Indonesian canonical URLs and exclude private/redirect URLs', () => {
  const index = generateSitemapIndexXml();
  const pages = generatePagesSitemapXml();
  const blog = generateBlogSitemapXml();

  assert.ok(index.includes(`${CANONICAL_ORIGIN}/sitemap-pages.xml`));
  assert.ok(index.includes(`${CANONICAL_ORIGIN}/sitemap-blog.xml`));

  for (const required of [
    '/layanan',
    '/laundry-kiloan',
    '/cuci-setrika',
    '/laundry-bed-cover-sprei',
    '/harga',
    '/tentang-kami',
    '/kontak',
    '/blog',
  ]) {
    assert.ok(pages.includes(`${CANONICAL_ORIGIN}${required}`), `Pages sitemap missing ${required}`);
  }
  assert.ok(pages.includes('<lastmod>'));

  for (const forbidden of [
    '/admin',
    '/courier',
    '/verify-checklist',
    '/services',
    '/pricing',
    '/about-us',
    '/about<',
    '/contact',
    '/terms-conditions',
    'orderId=',
  ]) {
    assert.equal(pages.includes(forbidden), false, `Pages sitemap should exclude ${forbidden}`);
    assert.equal(blog.includes(forbidden), false, `Blog sitemap should exclude ${forbidden}`);
  }

  for (const article of BLOG_ARTICLES) {
    assert.ok(blog.includes(`${CANONICAL_ORIGIN}/blog/${article.slug}`));
  }
});

test('private routes and booking transaction URLs are marked noindex, nofollow', () => {
  for (const path of ['/courier', '/courier/login', '/courier/dashboard', '/admin', '/verify-checklist/DOC-123', '/api/health']) {
    const meta = resolveSeoForRequest(path);
    assert.equal(meta.robots, 'noindex, nofollow', `${path} must be noindex`);
  }

  const bookingWithTx = resolveSeoForRequest('/booking', '?orderId=PKM-123');
  assert.equal(bookingWithTx.robots, 'noindex, nofollow');
  assert.equal(bookingWithTx.jsonLd.length, 0);

  const publicBooking = resolveSeoForRequest('/booking', '?service=laundry-kiloan');
  assert.equal(publicBooking.robots, 'index, follow');
});

test('unknown URLs return HTTP 404 and noindex without falling back to homepage', () => {
  const meta = resolveSeoForRequest('/halaman-yang-tidak-ada-xyz');
  assert.equal(meta.statusCode, 404);
  assert.equal(meta.robots, 'noindex, nofollow');
  assert.equal(meta.isNotFound, true);
});

test('redirect map handles legacy English and alias routes cleanly', () => {
  assert.equal(REDIRECT_ROUTES['/services'], '/layanan');
  assert.equal(REDIRECT_ROUTES['/pricing'], '/harga');
  assert.equal(REDIRECT_ROUTES['/about'], '/tentang-kami');
  assert.equal(REDIRECT_ROUTES['/about-us'], '/tentang-kami');
  assert.equal(REDIRECT_ROUTES['/contact'], '/kontak');
  assert.equal(REDIRECT_ROUTES['/terms-conditions'], '/terms-and-conditions');
});

test('JSON-LD schemas contain WebPage, verified fields only, and NO fabricated hours/ratings/address', () => {
  const homeMeta = resolveSeoForRequest('/', '');
  const serialized = JSON.stringify(homeMeta.jsonLd);
  assert.equal(serialized.includes('aggregateRating'), false);
  assert.equal(serialized.includes('reviewRating'), false);
  assert.equal(serialized.includes('streetAddress'), false);
  assert.equal(serialized.includes('openingHoursSpecification'), false);
  assert.equal(serialized.includes('openingHours'), false);
  assert.ok(serialized.includes('DryCleaningOrLaundry'));
  assert.ok(serialized.includes('Organization'));
  assert.ok(serialized.includes('WebSite'));
  assert.ok(serialized.includes('WebPage'));
  assert.ok(serialized.includes('FAQPage'));
  assert.ok(serialized.includes(BUSINESS_IDENTITY.whatsappE164));
  assert.ok(serialized.includes('https://www.instagram.com/pickupmelaundry.mlg/'));

  const kiloanMeta = resolveSeoForRequest('/laundry-kiloan', '');
  const kiloanSerialized = JSON.stringify(kiloanMeta.jsonLd);
  assert.ok(kiloanSerialized.includes('"@type":"Service"'));
  assert.ok(kiloanSerialized.includes('"@type":"WebPage"'));
  assert.ok(kiloanSerialized.includes('BreadcrumbList'));

  const blogMeta = resolveSeoForRequest('/blog/cara-menghitung-biaya-laundry', '');
  const blogSerialized = JSON.stringify(blogMeta.jsonLd);
  assert.ok(blogSerialized.includes('BlogPosting'));
  assert.ok(blogSerialized.includes('WebPage'));
  assert.ok(blogSerialized.includes('BreadcrumbList'));
});

test('injectSeoIntoHtml injects metadata, robots, canonical, and valid GSC tag only', () => {
  const baseHtml =
    '<!doctype html><html lang="id"><head><!-- SEO_HEAD_START --><title>Old</title><!-- SEO_HEAD_END --></head><body><!-- SEO_NOSCRIPT_START --><!-- SEO_NOSCRIPT_END --></body></html>';
  const meta = resolveSeoForRequest('/harga', '?lang=en');
  const out = injectSeoIntoHtml(baseHtml, meta, 'valid_token_123456');

  assert.ok(out.includes('<html lang="en">'));
  assert.ok(out.includes(`<title>${meta.title}</title>`));
  assert.ok(out.includes('href="https://pickupmelaundry.my.id/harga?lang=en"'));
  assert.ok(out.includes('name="google-site-verification" content="valid_token_123456"'));
  assert.ok(out.includes('<noscript>'));

  const outInvalidGsc = injectSeoIntoHtml(baseHtml, meta, '<script>alert(1)</script>');
  assert.equal(outInvalidGsc.includes('google-site-verification'), false);
});
