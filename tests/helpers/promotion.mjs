import promotion from '../../src/_data/promotion.json' with {type:'json'};

// Keep promotion-sensitive assertions deterministic after the campaign ends.
export const promotionTime = new Date((Date.parse(promotion.startsAt) + Date.parse(promotion.endsAt)) / 2);
export function promotionCheckout(href) {
  const url = new URL(href);
  if (promotion.enabled) url.searchParams.set('prefilled_promo_code', promotion.code);
  return url.href;
}
