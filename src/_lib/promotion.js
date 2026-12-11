import config from '../_data/promotion.json' with { type: 'json' };
import { escape } from '../layout.mjs';

// Preview is a local build option, never a visitor-controlled query parameter.
export function promotionFor(site) {
  const preview = process.env.TRAYAGE_PREVIEW_PROMOTION === '1';
  if (preview && process.env.REQUIRE_PUBLICATION_APPROVAL === '1') {
    throw new Error('Promotion previews cannot be used for a production publication build.');
  }
  if ((!config.enabled && !preview) || !site.checkoutEnabled) return null;
  if (!(Date.parse(config.startsAt) < Date.parse(config.endsAt))) throw new Error('Invalid promotion dates.');
  const discounted = (Math.round(Number(site.pricing.oneTimeUSD) * (100 - config.percentOff)) / 100).toFixed(2);
  if (discounted !== config.priceUSD) throw new Error('Promotion price does not match the regular price and discount.');
  return config;
}

export function salePrice(site) {
  const sale = promotionFor(site);
  if (!sale) return '';
  return `<span class="sale-price"><span class="visually-hidden">Sale price </span><strong>US$${escape(sale.priceUSD)}</strong><span class="sale-once">once</span><span class="sale-original"><span class="visually-hidden">Regular price </span><s>US$${escape(site.pricing.oneTimeUSD)}</s></span></span>`;
}

export function saleBadge(site) {
  const sale = promotionFor(site);
  return sale ? `<span class="sale-badge">${sale.percentOff}% off</span>` : '';
}

export function heroOffer(base, site, { home = false } = {}) {
  const sale = promotionFor(site);
  return `<div class="hero-offer"><p>${home ? 'Review free' : 'Review files free'} · ${site.pricing.trialDays}-day cleanup trial</p><p${sale ? ' data-regular-price' : ''}><strong>US$${escape(site.pricing.oneTimeUSD)} once.</strong> ${home ? 'No subscription.' : 'No subscription or automatic trial charge.'}</p>${sale ? `<div class="hero-sale" data-sale><div class="hero-sale-heading"><span>${escape(sale.name)} offer</span>${saleBadge(site)}</div>${salePrice(site)}<p class="sale-terms">With <strong>${escape(sale.code)}</strong> · Through ${escape(sale.shortEndLabel)}<br>No subscription. <a href="${base}download/#sale">See the offer <span aria-hidden="true">↗</span></a></p></div>` : ''}</div>`;
}

export function saleBanner(base, site) {
  const sale = promotionFor(site);
  return sale ? `<aside class="sale-banner" data-sale aria-label="Black Friday offer"><div class="wrap sale-banner-inner"><p><span class="sale-banner-label">${escape(sale.name)}</span><strong>Save ${sale.percentOff}% on Trayage</strong><span class="sale-banner-detail">US$${escape(sale.priceUSD)} once · Through ${escape(sale.shortEndLabel)}</span></p><a href="${base}download/#sale" data-analytics-placement="sale-banner">Get the offer <span aria-hidden="true">↗</span></a></div></aside>` : '';
}

export function downloadSale(site, channel) {
  const sale = promotionFor(site);
  if (!sale) return '';
  return `<div class="download-sale" data-sale><div class="hero-sale-heading"><span>${escape(sale.name)} offer</span>${saleBadge(site)}</div>${salePrice(site)}<p class="sale-terms">${channel === 'direct' ? `Save US$${(Number(site.pricing.oneTimeUSD) - Number(sale.priceUSD)).toFixed(2)} with <strong>${escape(sale.code)}</strong>.` : `Use <strong>${escape(sale.code)}</strong> for the one-time unlock.`}<br>Through ${escape(sale.endLabel)}${channel === 'apple' ? ' · US price' : ''}</p></div>`;
}

export function inlinePrice(site) {
  const sale = promotionFor(site);
  return sale ? `<span data-regular-price>US$${escape(site.pricing.oneTimeUSD)}</span><span data-sale>US$${escape(sale.priceUSD)} with ${escape(sale.code)}</span>` : `US$${escape(site.pricing.oneTimeUSD)}`;
}
