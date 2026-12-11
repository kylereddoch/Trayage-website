# Website promotions

The Black Friday offer is approved for publication through January 4, 2027, inclusive. Its website cutoff is midnight Pacific at the start of January 5 (`2027-01-05T08:00:00Z`), which is 2:00 a.m. Central on January 5.

## One configuration

`src/_data/promotion.json` holds the enable switch, dates, price, discount, code, and Apple redemption URL. `src/_lib/promotion.js` validates the dates and discounted price and renders shared components for the site banner, homepage pricing, audience landing pages, and download cards.

The regular price stays in `src/_data/site.json`. The existing structured data describes that unconditional offer; the seasonal discount requires the offer code. Historical blog posts retain their dated campaign details.

## Automatic expiry

`public/assets/promotion.js` runs before the page styles. It checks the browser's current date against the configured timestamps and sets `data-sale-active` only inside the sale window. The stylesheet then selects the sale or regular pricing.

A timer handles a page left open at the cutoff. The same check runs when a visitor returns to a tab or restores a page from the browser cache. At expiry, the new sale elements disappear, US$9.99 pricing returns, and the prefilled Stripe promotion code is removed. No scheduled deployment or manual edit is required. This display logic uses the visitor's device clock; Stripe and Apple enforce their own offer eligibility and expiry independently.

JavaScript-disabled browsers show the regular price and usable purchase links. When active, the Stripe code is added without removing registered placement attribution. Returning from the browser cache also preserves the analytics opt-out. No new cookies, storage, network calls, or visitor identifiers are introduced.

## Preview and maintenance

`TRAYAGE_PREVIEW_PROMOTION=1 npm run start` can render a disabled campaign locally. A production build with `REQUIRE_PUBLICATION_APPROVAL=1` rejects that preview override. Review and verify any changed offer terms before enabling or publishing another campaign.

The automated promotion checks exercise start and expiry boundaries, an open tab, fresh loads, cache restoration, opt-out, root and project-path URLs, and the no-JavaScript fallback:

```sh
npm test -- tests/promotion.spec.mjs tests/attribution.spec.mjs
REQUIRE_PUBLICATION_APPROVAL=1 SITE_BASE_PATH='' npm run check
```

Promotion-sensitive attribution tests use a fixed time within the campaign, so future builds remain deterministic after the real offer has ended. Dedicated expiry tests exercise the regular-price state independently.
