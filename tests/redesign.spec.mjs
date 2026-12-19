import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { publicPosts } from '../src/_lib/content-index.js';
import { home } from '../src/home.mjs';
import site from '../src/_data/site.json' with {type:'json'};
import releases from '../src/_data/releases.json' with {type:'json'};

for (const base of ['http://127.0.0.1:4175/','http://127.0.0.1:4176/Trayage-website/']) {
 test(`Redesign at ${base}: discovery, comparison and visible FAQ stay readable without JavaScript`,async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false});const page=await ctx.newPage();
  await page.goto(base);
  await expect(page).toHaveTitle('Trayage — Free Up Mac Space, Starting with Downloads');
  await expect(page.locator('h1')).toHaveText('Free up space on your Mac. Start with Downloads.');
  await expect(page.locator('.hero-description')).toContainText('storage you need');
  await expect(page.locator('.storage-overview')).toContainText('MacBook storage');
  await expect(page.locator('.storage-example')).toContainText('2.4 GB');
  await expect(page.locator('.storage-note')).toContainText('after you empty Trash yourself');
  await expect(page.locator('.home-post')).toHaveCount(3);
  await expect(page.locator('.home-posts')).toContainText('Guides');
  await expect(page.locator('.home-posts')).toContainText('Product news');
  await expect(page.locator('.home-faq-list summary')).toHaveCount(7);
  await expect(page.locator('.home-faq-list summary')).toContainText(['Can Trayage remind me to review Downloads?']);
  await expect(page.locator('.home-faq-list')).toContainText('In direct edition 1.1.4');
  await expect(page.locator('.home-faq-list')).toContainText('They run while Trayage is open');
  await expect(page.locator('.home-faq-list')).toContainText('macOS Storage or Finder may be enough');
  await expect(page.locator('.home-faq-list')).toContainText('no automatic charge');
  await expect(page.locator('.home-faq-list')).toContainText('confirm before they move to Trash');
  await page.getByText('Read the video transcript',{exact:true}).click();
  await expect(page.locator('.walkthrough-transcript')).toContainText('SHA-256 content checks identify matching downloads.');
  const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  const faq=graph.find(n=>n['@type']==='FAQPage');
  expect(faq.mainEntity.map(q=>q.name)).toEqual((await page.locator('.home-faq-list summary').allTextContents()).map(text=>text.replace(/\+$/, '').trim()));
  expect(faq.mainEntity.map(q=>q.acceptedAnswer.text)).toEqual(await page.locator('.home-faq-answer > p').allTextContents());
  await page.getByRole('navigation',{name:'Footer navigation'}).getByRole('link',{name:'Why Trayage?',exact:true}).click();
  await expect(page.locator('h1')).toContainText('Where should you start?');
  const jobs = page.locator('#downloads');
  for (const name of ['Tidey', 'Hazel', 'CleanMyMac']) await expect(jobs.getByRole('link', {name})).toBeVisible();
  await expect(jobs).toContainText('compares their contents locally by default');
  await expect(page.locator('#example')).toContainText('Trayage.dmg');
  await expect(page.locator('#limits')).toContainText('It is not a whole-disk duplicate search');
  await expect(page.locator('.cleanup-options-grid article')).toHaveCount(3);
  await expect(page.locator('.cleanup-options-grid')).toContainText('US$9.99 once');
  await expect(page.locator('#sources')).toContainText('Trayage’s developer');
  await expect(page.locator('.compare-header .button')).toHaveAttribute('href', base.includes('Trayage-website') ? '/Trayage-website/download/' : '/download/');
  await page.goto(base+'support/');
  await page.locator('summary').filter({hasText:'Which Macs can run Trayage?'}).click();
  await expect(page.getByText(/supports Apple silicon and Intel Macs running macOS 14 Sonoma or later/)).toBeVisible();
  await page.goto(base+'blog/can-you-delete-dmg-files/');
  await expect(page.locator('.article-body')).toContainText('only for DMG files. A PKG can still appear');
  await page.goto(base+'blog/your-first-trayage-review/');
  await expect(page.locator('.article-body')).toContainText('Nothing moves to Trash just because you review a folder.');
  await expect(page.locator('.article-share a')).toHaveCount(3);
  await expect(page.getByRole('button',{name:'Copy link'})).toBeHidden();
  await ctx.close();
 });
}
test('Homepage excludes unpublished posts and keeps category variety from the collection',()=>{
 const post=(title,category,date,extra={})=>({data:{title,category,path:`blog/${title}/`,description:'Description',...extra},date:new Date(date)});
 const storageGuide=post('free-up-space-on-mac','Guides','2026-12-15',{draft:true});
 const posts=[storageGuide,post('hidden','Guides','2026-10-12',{draft:true}),post('unindexed','Guides','2026-10-11',{noindex:true}),post('newest','Guides','2026-10-10'),post('second','Guides','2026-10-09'),post('third','Guides','2026-10-08'),post('news','Product news','2026-10-07')];
 expect(publicPosts(posts).map(p=>p.data.title)).toEqual(['newest','second','third','news']);
 const html=home('/',site,releases,{posts});
 expect(html).not.toContain('blog/hidden/');expect(html).not.toContain('blog/unindexed/');
 expect(html).toContain('blog/newest/');expect(html).toContain('blog/second/');expect(html).toContain('blog/news/');
 expect(html).not.toContain('blog/free-up-space-on-mac/');
 storageGuide.data.draft=false;
 expect(home('/preview/',site,releases,{posts})).toContain('class="text-link storage-guide-link" href="/preview/blog/free-up-space-on-mac/"');
});
test('Copy-link control reports success and failure without navigating or posting',async({page})=>{
 await page.goto('http://127.0.0.1:4175/blog/your-first-trayage-review/');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}},configurable:true}));
 await page.getByRole('button',{name:'Copy link'}).click();
 await expect(page.getByRole('status')).toContainText('Link copied');
 expect(await page.evaluate(()=>window.copied)).toBe('https://trayage.app/blog/your-first-trayage-review/');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Unavailable');}},configurable:true}));
 await page.getByRole('button',{name:'Copy link'}).click();
 await expect(page.getByRole('status')).toContainText('Could not copy automatically');
 await expect(page).toHaveURL('http://127.0.0.1:4175/blog/your-first-trayage-review/');
});
test('Capture redesign review surfaces',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({colorScheme:'light'});
 await page.goto('http://127.0.0.1:4175/');
 await page.screenshot({path:'artifacts/design/2026-10-09/website-desktop.png'});
 await page.screenshot({path:'artifacts/design/2026-10-09/website-full.png',fullPage:true});
 await page.goto('http://127.0.0.1:4175/compare/');
 await page.screenshot({path:'artifacts/design/2026-10-09/comparison-desktop.png'});
 await page.emulateMedia({colorScheme:'dark'});await page.goto('http://127.0.0.1:4175/');
 await page.screenshot({path:'artifacts/design/2026-10-09/website-dark.png'});
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({colorScheme:'light'});
 await page.screenshot({path:'artifacts/design/2026-10-09/website-mobile.png',fullPage:true});
});

for (const base of ['http://127.0.0.1:4175/', 'http://127.0.0.1:4176/Trayage-website/']) {
 test('Screenshot opens and closes without leaving the page at ' + base, async ({page}) => {
  await page.goto(base);
  const trigger = page.getByRole('link', {name: 'View the full Trayage app screenshot'});
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.getByRole('link', {name: 'View full screenshot',exact:true}).click();
  await page.getByRole('button', {name: 'Close screenshot'}).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(base);
 });
}

for (const scheme of ['light','dark']) {
 test(`Product cards and compact FAQs work in ${scheme}`, async ({page}) => {
  await page.emulateMedia({colorScheme:scheme});
  await page.goto('http://127.0.0.1:4175/');
  await expect(page.locator('.product-detail')).toHaveCount(3);
  const sections = await page.locator('#how-it-works, #pricing, #walkthrough, .home-faq').evaluateAll(nodes=>nodes.map(node=>node.id || 'faq'));
  expect(sections).toEqual(['how-it-works','pricing','walkthrough','faq']);
  for (const card of await page.locator('.product-detail-image').all()) {
   await card.click();
   const dialog=page.getByRole('dialog');
   await expect(dialog).toBeVisible();
   await expect.poll(() => dialog.locator('img').evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true);
   await page.keyboard.press('Escape');
   await expect(card).toBeFocused();
  }
  const question=page.locator('.home-faq-list summary').first();
  await expect(page.locator('.home-faq-answer').first()).toBeHidden();
  await question.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('.home-faq-answer').first()).toBeVisible();
  await expect(page.locator('.walkthrough-video')).toHaveAttribute('preload','none');
  await expect(page.locator('.walkthrough-video')).not.toHaveAttribute('autoplay');
  for(const width of [320,768,1440]) {
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const accessibility=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']).analyze();
   expect(accessibility.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  }
 });
}
