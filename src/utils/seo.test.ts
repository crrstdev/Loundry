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
    assert.ok(route.id.title.length >= 25 && route.id.title.length <= 75, `ID title length issue: ${route.path}`);
    assert.ok(route.en.title.length >= 25 && route.en.title.length <= 75, `EN title length issue: ${route.path}`);
    assert.ok(route.id.description.length >= 80 && route.id.description.length <= 185, `ID desc length issue: ${route.path}`);
    assert.ok(route.en.description.length >= 80 && route.en.description.length <= 185, `EN desc length issue: ${route.path}`);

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

test('all 8 blog articles have unique slugs, metadata, dates, and alt text', () => {
  assert.equal(BLOG_ARTICLES.length, 8);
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

test('sitemaps are valid XML and exclude private, redirect, and param URLs', () => {
  const index = generateSitemapIndexXml();
  const pages = generatePagesSitemapXml();
  const blog = generateBlogSitemapXml();

  assert.ok(index.includes(`${CANONICAL_ORIGIN}/sitemap-pages.xml`));
  assert.ok(index.includes(`${CANONICAL_ORIGIN}/sitemap-blog.xml`));

  assert.ok(pages.includes(`${CANONICAL_ORIGIN}/services`));
  assert.ok(pages.includes(`${CANONICAL_ORIGIN}/pricing`));
  assert.ok(pages.includes(`${CANONICAL_ORIGIN}/blog`));
  assert.ok(pages.includes('<lastmod>'));

  for (const forbidden of ['/admin', '/courier', '/verify-checklist', '/about-us', '/terms-conditions', 'orderId=']) {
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

test('redirect map handles legacy aliases cleanly', () => {
  assert.equal(REDIRECT_ROUTES['/about-us'], '/about');
  assert.equal(REDIRECT_ROUTES['/terms-conditions'], '/terms-and-conditions');
});

test('JSON-LD schemas contain no fabricated ratings, reviews, or unconfigured street addresses', () => {
  const homeMeta = resolveSeoForRequest('/', '');
  const serialized = JSON.stringify(homeMeta.jsonLd);
  assert.equal(serialized.includes('aggregateRating'), false);
  assert.equal(serialized.includes('reviewRating'), false);
  assert.equal(serialized.includes('streetAddress'), false);
  assert.ok(serialized.includes('DryCleaningOrLaundry'));
  assert.ok(serialized.includes('FAQPage'));
  assert.ok(serialized.includes(BUSINESS_IDENTITY.whatsappE164));

  const blogMeta = resolveSeoForRequest('/blog/tips-memilih-jasa-laundry-di-malang', '');
  const blogSerialized = JSON.stringify(blogMeta.jsonLd);
  assert.ok(blogSerialized.includes('BlogPosting'));
  assert.ok(blogSerialized.includes('BreadcrumbList'));
});

test('injectSeoIntoHtml injects metadata, robots, canonical, and valid GSC tag only', () => {
  const baseHtml =
    '<!doctype html><html lang="id"><head><!-- SEO_HEAD_START --><title>Old</title><!-- SEO_HEAD_END --></head><body><!-- SEO_NOSCRIPT_START --><!-- SEO_NOSCRIPT_END --></body></html>';
  const meta = resolveSeoForRequest('/pricing', '?lang=en');
  const out = injectSeoIntoHtml(baseHtml, meta, 'valid_token_123456');

  assert.ok(out.includes('<html lang="en">'));
  assert.ok(out.includes(`<title>${meta.title}</title>`));
  assert.ok(out.includes('href="https://pickupmelaundry.my.id/pricing?lang=en"'));
  assert.ok(out.includes('name="google-site-verification" content="valid_token_123456"'));
  assert.ok(out.includes('<noscript>'));

  const outInvalidGsc = injectSeoIntoHtml(baseHtml, meta, '<script>alert(1)</script>');
  assert.equal(outInvalidGsc.includes('google-site-verification'), false);
});
