import { test, expect } from '@playwright/test';
import site from '../src/_data/site.json' with { type: 'json' };
import releases from '../src/_data/releases.json' with { type: 'json' };
import socialCards from '../src/_data/socialCards.json' with { type: 'json' };
import { layout } from '../src/layout.mjs';
import { postRoutes } from './helpers/blog-posts.mjs';

const landingRoutes = ['for-freelancers/', 'for-students/', 'for-developers/'];
const routes = [...landingRoutes, '', 'download/', 'support/', 'roadmap/', 'changelog/', 'media-kit/', 'privacy/', 'terms/', 'refunds/', 'blog/', 'blog/guides/', 'blog/product-news/', 'about/', 'compare/', ...postRoutes];
const previewVideo = 'assets/media/trayage-walkthrough-2026-10-preview-v1.mp4';
for (const [port, base] of [[4175, '/'], [4176, '/Trayage-website/']]) {
  test(`SEO at ${base}: all public pages expose consistent server-rendered metadata`, async ({ browser, request }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const titles = new Set();
    const descriptions = new Set();
    try {
      for (const path of routes) {
        // Metadata is server-rendered; external badges must not delay these checks.
        await page.goto(`http://127.0.0.1:${port}${base}${path}`, {waitUntil: 'domcontentloaded'});
        const canonical = `${site.origin}${base}${path}`;
        const title = await page.title();
        const description = await page.locator('meta[name="description"]').getAttribute('content');
        expect(title.length).toBeGreaterThan(10);
        expect(title.length).toBeLessThanOrEqual(65);
        expect(description.length).toBeGreaterThan(60);
        expect(description).not.toMatch(/currently in development|undefined/i);
        titles.add(title); descriptions.add(description);
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
        for (const name of ['og:title', 'twitter:title']) await expect(page.locator(`meta[property="${name}"], meta[name="${name}"]`)).toHaveAttribute('content', title);
        for (const name of ['og:description', 'twitter:description']) await expect(page.locator(`meta[property="${name}"], meta[name="${name}"]`)).toHaveAttribute('content', description);
        const card = socialCards[path.replace(/^blog\//, '').replace(/\/$/, '')];
        const image = card ? `${site.seo.socialDirectory}/${card.key}.png` : site.seo.image;
        const alt = card ? `${card.title.replaceAll('|', ' ')} — Trayage` : site.seo.imageAlt;
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${site.origin}${base}${image}`);
        await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', `${site.origin}${base}${image}`);
        await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', alt);
        const imageResponse = await request.get(`http://127.0.0.1:${port}${base}${image}`);
        expect(imageResponse.status()).toBe(200);
        const bytes = await imageResponse.body();
        expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
        expect(bytes.length).toBeLessThan(1_000_000);
        await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
        if (!path) {
          const videoURL = `${site.origin}${base}${previewVideo}`;
          const videoMetadata = {
            'og:video': videoURL,
            'og:video:secure_url': videoURL,
            'og:video:type': 'video/mp4',
            'og:video:width': '1280',
            'og:video:height': '720'
          };
          for (const [property, content] of Object.entries(videoMetadata)) {
            await expect(page.locator(`meta[property="${property}"]`)).toHaveCount(1);
            await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute('content', content);
          }
        } else {
          await expect(page.locator('meta[property^="og:video"]')).toHaveCount(0);
        }
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow, max-image-preview:large');
        const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
        expect(schema['@context']).toBe('https://schema.org');
        const graph = schema['@graph'];
        const publisher = graph.find(node => node['@type'] === 'Person');
        expect(publisher.name).toBe('Kyle Reddoch');
        expect(graph.some(node => node['@type'] === 'Organization')).toBe(false);
        const webpage = graph.find(node => node['@id'] === `${canonical}#webpage`);
        expect(webpage.url).toBe(canonical);
        expect(webpage.description).toBe(description);
        const app = graph.find(node => node['@type'] === 'SoftwareApplication');
        if (path === '' || path === 'download/') {
          expect(app.operatingSystem).toBe(`macOS ${releases.minimumMacOS} or later`);
          expect(app.downloadUrl).toBe(releases.direct.url);
          expect(app.processorRequirements).toBe(releases.direct.architectures.replace(' + ', ' or '));
          expect(app.screenshot).toBe(`${site.origin}${base}assets/brand-violet/overview-light.png`);
          expect(app.featureList).toEqual(expect.arrayContaining([
            expect.stringMatching(/SHA-256, enabled by default/), 'Optional folder-size reminders'
          ]));
          expect(app.offers.price).toBe(site.pricing.oneTimeUSD);
          expect(app.offers.priceCurrency).toBe('USD');
          expect(app.offers.url).toBe(`${site.origin}${base}download/`);
          expect(app.installUrl).toBe(releases.appStore.url);
          expect(app.sameAs).toContain(releases.appStore.url);
          expect(webpage.mainEntity).toEqual({ '@id': app['@id'] });
          expect(webpage.about).toEqual({ '@id': app['@id'] });
          expect(app.mainEntityOfPage).toEqual({ '@id': `${site.origin}${base}#webpage` });
          expect(app.image).toBe(`${site.origin}${base}assets/brand-violet/trayage-app-icon-256.png`);
          expect(app.offers['@id']).toBe(`${site.origin}${base}#direct-license`);
          if (!path) {
            const faq = graph.find(node => node['@type'] === 'FAQPage');
            expect(webpage.hasPart).toEqual({ '@id': faq['@id'] });
            expect(faq.about).toEqual({ '@id': app['@id'] });
          }
          expect(app.aggregateRating).toBeUndefined();
          expect(app.review).toBeUndefined();
        } else expect(app).toBeUndefined();
        if (path && !landingRoutes.includes(path)) {
          const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement;
          const visible = await page.locator('.breadcrumbs li').evaluateAll(nodes => nodes.map(node => ({ name: node.textContent.trim(), url: node.querySelector('a')?.href })));
          expect(crumbs.map(crumb => crumb.name)).toEqual(visible.map(item => item.name));
          expect(crumbs.at(-1).item).toBe(canonical);
          expect(crumbs.slice(0, -1).map(crumb => crumb.item)).toEqual(visible.slice(0, -1).map(item => item.url.replace(`http://127.0.0.1:${port}`, site.origin)));
        }
      }
      expect(titles.size).toBe(routes.length);
      expect(descriptions.size).toBe(routes.length);
      const response = await request.get(`http://127.0.0.1:${port}${base}${site.seo.image}`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');
      const png = await response.body();
      expect(png.readUInt32BE(16)).toBe(site.seo.imageWidth);
      expect(png.readUInt32BE(20)).toBe(site.seo.imageHeight);
      expect(png.length).toBeLessThan(1_000_000);
    } finally { await context.close(); }
  });

  test(`SEO at ${base}: Messages video downloads within the preview resource budget`, async ({ page, request }) => {
    const origin = `http://127.0.0.1:${port}`;
    const response = await request.get(`${origin}${base}`);
    expect(response.status()).toBe(200);
    const html = await response.body();
    expect(html.length).toBeLessThan(1_000_000);
    // Parse the response without executing page scripts, as Messages does.
    const resources = await page.evaluate(source => {
      const head = new DOMParser().parseFromString(source, 'text/html').head;
      return [...head.querySelectorAll('meta[property="og:video"], meta[property="og:image"], link[rel~="icon"], link[rel="apple-touch-icon"]')]
        .map(node => node.getAttribute('content') || node.getAttribute('href'));
    }, html.toString());
    expect(resources).toContain(`${site.origin}${base}${previewVideo}`);
    let resourceBytes = 0;
    let video;
    for (const resource of new Set(resources)) {
      const url = new URL(resource, `${site.origin}${base}`);
      expect(url.origin).toBe(site.origin);
      const asset = await request.get(`${origin}${url.pathname}`);
      expect(asset.status(), resource).toBe(200);
      const bytes = await asset.body();
      resourceBytes += bytes.length;
      if (url.pathname === `${base}${previewVideo}`) {
        expect(asset.headers()['content-type']).toBe('video/mp4');
        expect(asset.headers()['accept-ranges']).toBe('bytes');
        video = bytes;
      }
    }
    // Apple's 10 MB guideline covers video, preview image, and icons together.
    expect(resourceBytes).toBeLessThan(10_000_000);
    expect(video).toBeDefined();
    const atoms = [];
    for (let offset = 0; offset < video.length;) {
      expect(offset + 8).toBeLessThanOrEqual(video.length);
      const size = video.readUInt32BE(offset);
      const atomSize = size === 1 ? Number(video.readBigUInt64BE(offset + 8)) : size || video.length - offset;
      expect(atomSize).toBeGreaterThanOrEqual(size === 1 ? 16 : 8);
      expect(offset + atomSize).toBeLessThanOrEqual(video.length);
      atoms.push(video.toString('ascii', offset + 4, offset + 8));
      offset += atomSize;
    }
    expect(atoms).toContain('ftyp');
    expect(atoms).toContain('moov');
    expect(atoms).toContain('mdat');
    expect(atoms.indexOf('moov')).toBeLessThan(atoms.indexOf('mdat'));
    const range = await request.get(`${origin}${base}${previewVideo}`, { headers: { Range: 'bytes=0-99' } });
    expect(range.status()).toBe(206);
    expect(range.headers()['content-type']).toBe('video/mp4');
    expect(range.headers()['content-range']).toBe(`bytes 0-99/${video.length}`);
    expect(await range.body()).toEqual(video.subarray(0, 100));
  });

  test(`SEO at ${base}: sitemap matches canonical pages and missing pages stay excluded`, async ({ page, request }) => {
    const host = `http://127.0.0.1:${port}${base}`;
    const robots = await (await request.get(`${host}robots.txt`)).text();
    expect(robots).toContain(`Sitemap: ${site.origin}${base}sitemap.xml`);
    expect(robots).not.toContain('Disallow: /');
    const xml = await (await request.get(`${host}sitemap.xml`)).text();
    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
    expect(locations.sort()).toEqual(routes.map(path => `${site.origin}${base}${path}`).sort());
    expect(new Set(locations).size).toBe(locations.length);
    const missing = await page.goto(`${host}missing-page/`);
    expect(missing.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
  });
}

test('SEO guards omit unpublished identities and unavailable purchase offers', async ({ page }) => {
  const render = overrides => layout({ title: 'Trayage', description: 'A Mac app.', body: '<h1>Trayage</h1>', base: '/', site, releases, ...overrides });
  for (const overrides of [{ site: { ...site, publicationApproved: false } }, { noindex: true }, { path: '404.html' }]) {
    await page.setContent(render(overrides));
    await expect(page.locator('link[rel="canonical"], meta[property="og:url"], script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  }
  await page.setContent(render({ site: { ...site, checkoutEnabled: false } }));
  let graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  expect(graph.find(node => node['@type'] === 'SoftwareApplication').offers).toBeUndefined();
  await page.setContent(render({ releases: { ...releases, direct: { ...releases.direct, status: 'preparing' } } }));
  graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  const app = graph.find(node => node['@type'] === 'SoftwareApplication');
  expect(app.offers).toBeUndefined();
  expect(app.downloadUrl).toBeUndefined();
  expect(app.softwareVersion).toBe(releases.appStore.version);
  expect(app.installUrl).toBe(releases.appStore.url);
  await page.setContent(render({ releases: { ...releases, direct: { ...releases.direct, status: 'preparing' }, appStore: { ...releases.appStore, status: 'preparing' } } }));
  graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  const unavailable = graph.find(node => node['@type'] === 'SoftwareApplication');
  expect(unavailable.softwareVersion).toBeUndefined();
  expect(unavailable.installUrl).toBeUndefined();
  expect(unavailable.sameAs).not.toContain(releases.appStore.url);
  await page.setContent(render({ site: { ...site, origin: '' } }));
  await expect(page.locator('meta[property^="og:video"]')).toHaveCount(0);
});

test('structured data safely preserves punctuation and script-like text', async ({ page }) => {
  const description = 'Review "files" & folders </script><script>window.injected = true</script>';
  await page.setContent(layout({ title: 'A "title" & more', description, body: '<h1>Trayage</h1>', base: '/', site, releases }));
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  expect(graph.find(node => node['@type'] === 'WebPage').description).toBe(description);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
});
