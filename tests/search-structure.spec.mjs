import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { contentDate } from '../src/_lib/content-index.js';
import { publishedPosts } from './helpers/blog-posts.mjs';

const datedPages = await Promise.all(['index', 'blog/index', 'blog/guides', 'freelancers', 'students', 'developers', 'compare', 'download', 'changelog', 'support', 'media-kit'].map(async name => (await import(`../src/${name}.11ty.js`)).data));

for (const [port, base] of [[4175, '/'], [4176, '/Trayage-website/']]) {
  test(`Search structure at ${base}: visible facts, author, categories, dates, and images agree`, async ({ browser, request }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const host = `http://127.0.0.1:${port}${base}`;
    const graph = async () => JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
    try {
      // Inspect server-rendered content without waiting for external badge images.
      await page.goto(`${host}support/`, {waitUntil: 'domcontentloaded'});
      const faq = (await graph()).find(node => Array.isArray(node['@type']) && node['@type'].includes('FAQPage'));
      await expect(page.getByRole('link', {name:'folder-size reminder', exact:true, includeHidden:true})).toHaveAttribute('href', base + 'blog/trayage-folder-size-reminders-review-downloads/');
      const questions = await page.locator('.faq-list details').evaluateAll(nodes => nodes.map(node => ({ question: node.querySelector('summary').childNodes[0].textContent, answer: node.querySelector('.faq-answer').textContent.trim() })));
      expect(faq.mainEntity.map(q => q.name)).toEqual(questions.map(q => q.question));
      for (const [i, q] of faq.mainEntity.entries()) {
        const text = await page.evaluate(html => new DOMParser().parseFromString(html, 'text/html').body.textContent, q.acceptedAnswer.text);
        expect(text).toBe(questions[i].answer);
      }
      for (const landing of datedPages.filter(data => data.landingPage)) {
        await page.goto(host + landing.path, {waitUntil: 'domcontentloaded'});
        const nodes = await graph();
        const answers = nodes.find(node => node['@type'] === 'FAQPage');
        const visibleAnswers = await page.locator('.audience-answer').evaluateAll(nodes => nodes.map(node => ({ question: node.querySelector('h3').textContent, answer: node.querySelector('p').textContent })));
        expect(answers.mainEntity.map(question => ({ question: question.name, answer: question.acceptedAnswer.text }))).toEqual(visibleAnswers);
        await expect(page.locator(new URL(answers.url).hash)).toHaveCount(1);
        expect(nodes.find(node => node['@type'] === 'WebPage').dateModified).toBe(contentDate(landing.updated));
        await expect(page.locator('.hero-description')).toContainText(/storage/i);
        await expect(page.locator('main a[href$="blog/free-up-space-on-mac/"]')).toHaveAttribute('href', `${base}blog/free-up-space-on-mac/`);
      }
      for (const route of ['blog/', 'blog/guides/', 'blog/product-news/']) {
        await page.goto(host + route, {waitUntil: 'domcontentloaded'});
        const nodes = await graph();
        expect(nodes.some(node => node['@type'] === 'CollectionPage')).toBe(true);
        const items = nodes.find(node => node['@type'] === 'ItemList');
        expect(items.itemListElement.map(item => item.name)).toEqual(await page.locator('.blog-card h2').allTextContents());
        expect(items.numberOfItems).toBe(await page.locator('.blog-card').count());
      }
      const featuredAndExamplePosts = publishedPosts.filter(post => post.featured || ['blog/clean-up-mac-downloads/', 'blog/can-you-delete-dmg-files/', 'blog/introducing-trayage/', 'blog/check-duplicate-files-on-mac/'].includes(post.path));
      for (const post of featuredAndExamplePosts) {
        await page.goto(host + post.path, {waitUntil: 'domcontentloaded'});
        const article = (await graph()).find(node => node['@type'] === 'BlogPosting');
        expect(article.headline).toBe(await page.locator('h1').textContent());
        expect(article.author.name).toBe('Kyle Reddoch');
        expect(article.author.url).toBe(`https://trayage.app${base}about/`);
        await expect(page.locator('[rel="author"]')).toHaveAttribute('href', `${base}about/`);
        expect(article.dateModified).toBe(post.modified);
        expect(article.datePublished).toBe(new Date(post.date).toISOString());
        if (post.updated) {
          await expect(page.locator('.blog-meta')).toContainText('Updated');
          await expect(page.locator('.blog-meta span time')).toHaveAttribute('datetime', new Date(post.updated).toISOString());
        } else await expect(page.locator('.blog-meta')).not.toContainText('Updated');
        expect(article.wordCount).toBeGreaterThan(200);
        const image = new URL(article.image).pathname;
        await expect(page.locator(`.article-body img[src="${image}"]`)).toHaveCount(1);
        expect((await request.get(`http://127.0.0.1:${port}${image}`)).status()).toBe(200);
      }
      await page.goto(host + 'about/', {waitUntil: 'domcontentloaded'});
      expect((await graph()).find(node => node['@type'] === 'AboutPage').mainEntity['@id']).toContain('#publisher');
      await expect(page.locator('main')).toContainText('Kyle reviews articles before publication');
      const sitemap = await (await request.get(host + 'sitemap.xml')).text();
      const dates = await page.evaluate(xml => {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        return [...doc.querySelectorAll('url')].map(node => ({ url: node.querySelector('loc').textContent, modified: node.querySelector('lastmod')?.textContent }));
      }, sitemap);
      const articleDates = new Map(publishedPosts.map(post => [`https://trayage.app${base}${post.path}`, post.modified]));
      const pageDates = new Map(datedPages.map(data => [`https://trayage.app${base}${data.path}`, contentDate(data.updated)]));
      for (const entry of dates) {
        if (articleDates.has(entry.url)) expect(entry.modified, entry.url).toBe(articleDates.get(entry.url));
        else if (pageDates.has(entry.url)) expect(entry.modified, entry.url).toBe(pageDates.get(entry.url));
        else expect(entry.modified).toBeUndefined();
      }
    } finally { await context.close(); }
  });
}

test('Search crawler rules preserve public access and invalid content dates fail clearly', async () => {
  const robots = await readFile('dist-root/robots.txt', 'utf8');
  for (const bot of ['*', 'OAI-SearchBot', 'PerplexityBot']) {
    const group = robots.split('\n\n').find(group => group.includes(`User-agent: ${bot}\n`));
    expect(group).toContain('Allow: /');
  }
  expect(robots).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=no');
  expect(robots).not.toContain('Disallow:');
  expect(() => contentDate('not-a-date')).toThrow('Invalid content date');
});
