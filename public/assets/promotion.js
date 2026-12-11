// Run before styles so an expired offer never flashes on screen. The regular
// price remains the fallback when JavaScript is unavailable. No storage or requests.
(() => {
  const config = document.currentScript;
  const start = Date.parse(config.dataset.saleStart);
  const end = Date.parse(config.dataset.saleEnd);
  const code = config.dataset.saleCode;
  let timer;
  function sync() {
    const now = Date.now();
    const active = now >= start && now < end;
    document.documentElement.toggleAttribute('data-sale-active', active);
    for (const link of document.querySelectorAll('a[data-sale-checkout]')) {
      const url = new URL(link.href);
      // Preserve placement attribution and any other checkout options.
      if (active && !url.searchParams.has('prefilled_promo_code')) url.searchParams.set('prefilled_promo_code', code);
      else if (!active && url.searchParams.get('prefilled_promo_code') === code) url.searchParams.delete('prefilled_promo_code');
      link.href = url.href;
    }
    clearTimeout(timer);
    const boundary = now < start ? start : end;
    if (boundary > now) timer = setTimeout(sync, Math.min(boundary - now, 2147483647));
  }
  sync();
  document.addEventListener('DOMContentLoaded', () => {
    sync();
    // Attribution restores its base links on pageshow. Apply the offer after it.
    window.addEventListener('pageshow', sync);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
})();
