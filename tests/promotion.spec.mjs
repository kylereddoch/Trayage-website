import {test, expect} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import site from '../src/_data/site.json' with {type:'json'};
import promotion from '../src/_data/promotion.json' with {type:'json'};
import {isolatedProduction} from './helpers/analytics.mjs';
import {promotionTime, promotionCheckout} from './helpers/promotion.mjs';

const checkout = '[data-sale-checkout]';
const routes = ['', 'download/', 'for-students/', 'for-developers/', 'for-freelancers/'];
const start = Date.parse(promotion.startsAt);
const end = Date.parse(promotion.endsAt);

test.describe('scheduled sale', () => {
  test.skip(!promotion.enabled, 'No enabled campaign to exercise.');

  for (const base of ['http://127.0.0.1:4175/', 'http://127.0.0.1:4176/Trayage-website/']) {
    test(`active pricing and redemption routes at ${new URL(base).pathname}`, async ({page}) => {
      await page.clock.setFixedTime(promotionTime);
      for (const route of routes) {
        await page.goto(base + route);
        await expect(page.locator('.sale-banner')).toBeVisible();
        await expect(page.locator('.sale-banner')).toContainText(`Save ${promotion.percentOff}%`);
        const prices = page.locator(route === 'download/' ? '.download-sale' : '.hero-sale');
        await expect(prices).toHaveCount(route === 'download/' ? 2 : 1);
        for (const price of await prices.all()) {
          await expect(price).toBeVisible();
          await expect(price).toContainText(`US$${promotion.priceUSD}`);
          await expect(price.locator('s')).toHaveText(`US$${site.pricing.oneTimeUSD}`);
          await expect(price).toContainText(promotion.code);
        }
        await expect(page.locator('[data-regular-price]:visible')).toHaveCount(0);
      }
      await page.goto(base + 'compare/', {waitUntil: 'domcontentloaded'});
      const cost = page.locator('.cleanup-option-trayage .cleanup-cost');
      await expect(cost.locator('[data-sale]')).toHaveText(`US$${promotion.priceUSD} with ${promotion.code}`);
      await expect(cost.locator('[data-sale]')).toBeVisible();
      await page.clock.setFixedTime(end);
      await page.reload({waitUntil: 'domcontentloaded'});
      await expect(cost.locator('[data-sale]')).toBeHidden();
      await expect(cost.locator('[data-regular-price]')).toBeVisible();
      await page.clock.setFixedTime(promotionTime);
      await page.goto(base + 'download/');
      await expect(page.locator(checkout)).toHaveAttribute('href', promotionCheckout(site.links.oneTime));
      await expect(page.locator('[data-analytics-placement="app-store-sale"]')).toHaveAttribute('href', promotion.appleRedeemURL);
      await expect(page.locator('.download-sale').first()).toContainText(promotion.endLabel);
    });
  }

  test('activates at the start without a reload', async ({page}) => {
    await page.clock.install({time:new Date(start - 60_000)});
    await page.goto('http://127.0.0.1:4175/download/', {waitUntil:'domcontentloaded'});
    await page.clock.pauseAt(new Date(start - 1000));
    await expect(page.locator('.sale-banner')).toBeHidden();
    await expect(page.locator(checkout)).toHaveAttribute('href', site.links.oneTime);
    await page.clock.runFor(1500);
    await expect(page.locator('.sale-banner')).toBeVisible();
    await expect(page.locator(checkout)).toHaveAttribute('href', promotionCheckout(site.links.oneTime));
  });

  test('expires in an open page and preserves placement attribution', async ({page}) => {
    const id = 'bf2026_x_personal_reminder';
    await isolatedProduction(page, {blocked:true});
    await page.clock.install({time:new Date(end - 60_000)});
    await page.goto(`${site.origin}/download/?via=${id}`, {waitUntil:'domcontentloaded'});
    await page.clock.pauseAt(new Date(end - 1000));
    await expect(page.locator('.sale-banner')).toBeVisible();
    await expect(page.locator(checkout)).toHaveAttribute('href', promotionCheckout(`${site.links.oneTime}?client_reference_id=${id}`));
    await page.clock.runFor(1500);
    await expect(page.locator('[data-sale]:visible')).toHaveCount(0);
    await expect(page.locator(checkout)).toHaveText(`Buy Trayage — US$${site.pricing.oneTimeUSD} ↗`, {useInnerText:true});
    await expect(page.locator(checkout)).toHaveAttribute('href', `${site.links.oneTime}?client_reference_id=${id}`);
    await expect(page.locator('.apple-sale-action')).toBeHidden();
  });

  test('fresh and restored pages after expiry show only regular pricing', async ({page}) => {
    await page.clock.setFixedTime(new Date(end + 1000));
    for (const route of routes) {
      await page.goto('http://127.0.0.1:4175/' + route);
      await expect(page.locator('[data-sale]:visible')).toHaveCount(0);
      await expect(page.locator('[data-regular-price]').first()).toBeVisible();
    }
    await isolatedProduction(page, {blocked:true});
    await page.clock.setFixedTime(promotionTime);
    await page.goto(`${site.origin}/download/?via=bf2026_x_personal_reminder`);
    await expect(page.locator('.sale-banner')).toBeVisible();
    await page.clock.setFixedTime(new Date(end + 1000));
    await page.evaluate(() => {
      localStorage.setItem('tinylytics_ignore', 'true');
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
    });
    await expect(page.locator('[data-sale]:visible')).toHaveCount(0);
    await expect(page.locator(checkout)).toHaveAttribute('href', site.links.oneTime);
  });

  test('regular pricing and checkout remain usable without JavaScript', async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled:false});
    try {
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:4175/download/');
      await expect(page.locator('[data-sale]:visible')).toHaveCount(0);
      await expect(page.locator(checkout)).toHaveAttribute('href', site.links.oneTime);
      await expect(page.locator(checkout)).toContainText(`US$${site.pricing.oneTimeUSD}`);
    } finally { await context.close(); }
  });
});

test('the production guard rejects a promotion preview override', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import site from './src/_data/site.json' with {type:'json'};
    import {promotionFor} from './src/_lib/promotion.js';
    promotionFor(site);
  `], {encoding:'utf8', env:{...process.env, REQUIRE_PUBLICATION_APPROVAL:'1', TRAYAGE_PREVIEW_PROMOTION:'1'}});
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain('Promotion previews cannot be used for a production publication build.');
});
