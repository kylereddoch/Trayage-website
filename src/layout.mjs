import { promotionFor, saleBanner } from './_lib/promotion.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import socialCards from './_data/socialCards.json' with { type: 'json' };
import placements from './_data/placements.json' with { type: 'json' };
import { breadcrumbItems } from './_lib/content-index.js';
import { hasDownload } from './_lib/releases.js';
import { techTwitterBadge } from './tech-twitter-badge.mjs';
import { absoluteURL, isIndexable, serializeSchema, structuredData } from './_lib/seo.js';
export const escape = (value) => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
export const arrow = '<span aria-hidden="true">↗</span>';
const assetVersion = file => createHash('sha256').update(readFileSync(new URL(`../public/assets/${file}`, import.meta.url))).digest('hex').slice(0, 12);
const redesignVersion = assetVersion('redesign.css');

function linkEvent(href, tag, site) {
  if (!site.analytics?.enabled) return null;
  const decodedHref = href.replaceAll('&amp;', '&');
  // Preserve TinyShelf's required embed HTML exactly, including the link attributes.
  if (decodedHref === 'https://www.tinyshelf.co/?ref=trayage.app') return null;
  if (/\bdata-screenshot(?:=|\s|>)/.test(tag)) return ['demo.screenshot', tag.match(/data-screenshot="([^"]+)"/)?.[1] || 'overview'];
  if (decodedHref === '#walkthrough') return ['demo.view', 'walkthrough'];
  const download = /(?:^|\s)download(?:[\s=>]|$)/i.test(tag);
  if (download) {
    const filename = decodedHref.split(/[?#]/, 1)[0].split('/').pop() || 'download';
    return ['file.download', filename];
  }
  if (decodedHref.startsWith('mailto:?')) return ['content.share', 'email'];
  if (decodedHref.startsWith('https://twitter.com/intent/tweet?')) return ['content.share', 'x'];
  if (decodedHref.startsWith('mailto:')) {
    const subject = new URL(decodedHref).searchParams.get('subject')?.toLowerCase() || '';
    if (subject.includes('first trayage review')) return ['feedback.review', 'email'];
    if (subject.includes('refund')) return ['support.refund', 'email'];
    if (subject.includes('media') || subject.includes('press')) return ['support.press', 'email'];
    return ['support.email', 'trayage'];
  }
  if (/^(?:\/[^?#]*)?\/download\/$/.test(decodedHref)) return ['download.intent', 'download-page'];
  if (/^(?:\/[^?#]*)?\/compare\/$/.test(decodedHref)) return ['content.compare', 'comparison'];
  if (!/^https?:\/\//i.test(decodedHref)) return null;

  const destination = new URL(decodedHref);
  if (decodedHref === site.links.oneTime) return ['purchase.checkout', 'direct'];
  if (decodedHref === site.links.billing) return ['billing.portal', 'stripe'];
  if (decodedHref === site.links.licenses) return ['license.portal', 'keylight'];
  if (decodedHref === site.links.productHunt) return ['social.producthunt', 'trayage'];
  if (decodedHref === site.links.launchNest) return ['social.launchnest', 'trayage'];
  if (decodedHref === site.links.x) return ['social.x', 'trayage'];
  if (decodedHref === site.publisherURL) return ['publisher.visit', 'relaybyte'];
  if (destination.hostname === 'testflight.apple.com') return ['beta.view', 'testflight'];
  if (destination.hostname === 'apps.apple.com') return ['store.view', 'mac-app-store'];
  if (destination.hostname === 'reportaproblem.apple.com') return ['refund.apple', 'report-a-problem'];
  if (destination.hostname === 'github.com' && destination.pathname.includes('/releases/download/')) {
    return ['file.download', destination.pathname.split('/').pop() || 'trayage'];
  }
  if (destination.hostname === 'github.com' && destination.pathname.endsWith('/issues/new')) {
    const template = destination.searchParams.get('template') || '';
    if (template.includes('feature')) return ['feedback.idea', 'github'];
    if (template.includes('bug')) return ['feedback.bug', 'github'];
  }
  if (destination.hostname === 'github.com' && /\/issues\/\d+$/.test(destination.pathname)) {
    return ['roadmap.issue', destination.pathname.split('/').pop()];
  }
  if (destination.hostname === 'github.com' && destination.pathname.includes('/issues')) return ['feedback.issues', 'github'];
  if (/privacy|legal/.test(destination.pathname) || decodedHref === site.analytics.privacyURL) {
    return ['policy.provider', destination.hostname];
  }
  return ['outbound.click', destination.hostname];
}

export function addLinkTracking(html, site) {
  if (!site.analytics?.enabled) return html;
  return html.replace(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi, (tag, href) => {
    if (tag.includes('data-tinylytics-event=')) return tag;
    const event = linkEvent(href, tag, site);
    if (!event) return tag;
    const placement = tag.match(/data-analytics-placement="([a-z0-9-]+)"/)?.[1];
    if (placement) event[1] += `:${placement}`;
    return tag.replace(/>$/, ` data-tinylytics-event="${escape(event[0])}" data-tinylytics-event-value="${escape(event[1])}">`);
  });
}

export function icon(name, className = '') {
  const paths = {
    tray: '<path d="m3 12 3-7h12l3 7v7H3z"/><path d="M3 12h5l2 3h4l2-3h5"/>',
    files: '<rect x="8" y="7" width="12" height="14" rx="2"/><path d="M15 7V3H4v13h4"/>',
    drive: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 14h18m-5 2.5h1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    folder: '<path d="M3 7V5h6l2 2h10v13H3z"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
    key: '<circle cx="8" cy="9" r="5"/><path d="m12 13 8 8m-4-4 3-3m-6 0 3-3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    mac: '<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0h10"/>'
  };
  return `<svg class="icon ${className}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.tray}</svg>`;
}
export function layout({ title, seoTitle, description, path = '', body, base, site, releases, kind = '', noindex = false, article = false, published, updated, category, collections, faqs, articleImage, articleText, socialKey, landingPage = false }) {
  const url = (part = '') => `${base}${part}`;
  const isHome = path === '';
  const sale = promotionFor(site);
  const publisherBrand = escape(site.publisherBrand || site.publisher);
  const publisherLabel = site.publisherMark ? `<span class="publisher-brand"><img src="${escape(url(site.publisherMark))}" alt="" width="26" height="26"><span>${publisherBrand}</span></span>` : publisherBrand;
  const publisherCredit = site.publisherURL ? `<a href="${escape(site.publisherURL)}">${publisherLabel}</a>` : publisherLabel;
  const fullTitle = seoTitle || (isHome ? 'Trayage — Downloads Cleanup App for Mac' : `${title} — Trayage`);
  const indexable = isIndexable(site, path, noindex);
  const canonical = indexable ? absoluteURL(site, base, path) : '';
  const social = socialCards[socialKey || path.replace(/^blog\//, '').replace(/\/$/, '')];
  const socialImage = site.origin ? absoluteURL(site, base, social ? `${site.seo.socialDirectory}/${social.key}.png` : site.seo.image) : '';
  const socialAlt = social ? `${social.title.replaceAll('|', ' ')} — Trayage` : site.seo.imageAlt;
  // Messages needs a direct media URL in the initial HTML (Apple TN3156).
  // Keep this lightweight share export separate from the full on-page walkthrough.
  const socialVideo = isHome && site.origin ? absoluteURL(site, base, 'assets/media/trayage-walkthrough-2026-10-preview-v1.mp4') : '';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#f7f5fc">
  <meta name="description" content="${escape(description)}">
  <meta name="author" content="${escape(site.publisher)}">
  <meta name="application-name" content="${escape(site.name)}">
  <meta name="robots" content="${indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'}">
  <title>${escape(fullTitle)}</title>
  <meta property="og:title" content="${escape(fullTitle)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${article ? 'article' : 'website'}">
  ${article && published ? `<meta property="article:published_time" content="${new Date(published).toISOString()}">${updated ? `<meta property="article:modified_time" content="${new Date(updated).toISOString()}">` : ''}` : ''}
  <meta property="og:site_name" content="Trayage">
  <meta property="og:locale" content="en_US">
  ${canonical ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}">` : ''}
  ${indexable ? `<link rel="describedby" type="text/plain" href="${escape(url('llms.txt'))}">` : ''}
  ${socialImage ? `<meta property="og:image" content="${escape(socialImage)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="${site.seo.imageWidth}">
  <meta property="og:image:height" content="${site.seo.imageHeight}">
  <meta property="og:image:alt" content="${escape(socialAlt)}">` : ''}
  ${socialVideo ? `<meta property="og:video" content="${escape(socialVideo)}">
  <meta property="og:video:secure_url" content="${escape(socialVideo)}">
  <meta property="og:video:type" content="video/mp4">
  <meta property="og:video:width" content="1280">
  <meta property="og:video:height" content="720">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@thecyberseckyle">
  <meta name="twitter:site" content="${escape(site.seo.twitterSite)}">
  <meta name="twitter:title" content="${escape(fullTitle)}">
  <meta name="twitter:description" content="${escape(description)}">
  ${socialImage ? `<meta name="twitter:image" content="${escape(socialImage)}"><meta name="twitter:image:alt" content="${escape(socialAlt)}">` : ''}
  ${indexable ? `<script type="application/ld+json">${serializeSchema(structuredData({ site, releases, base, path, title, description, article, published, updated, category, collections, faqs, articleImage, articleText, socialKey, landingPage }))}</script>` : ''}
  ${site.publicationApproved && site.origin ? `<link rel="alternate" type="application/rss+xml" title="Trayage Blog" href="${url('blog/feed.xml')}">` : ''}
  <link rel="icon" type="image/png" sizes="48x48" href="${url('assets/brand-violet/favicon.png')}">
  <link rel="apple-touch-icon" sizes="180x180" href="${url('assets/brand-violet/apple-touch-icon.png')}">
  <script src="${url('assets/theme.js')}?v=${assetVersion('theme.js')}"></script>
  ${sale ? `<script src="${url('assets/promotion.js')}?v=${assetVersion('promotion.js')}" data-sale-start="${escape(sale.startsAt)}" data-sale-end="${escape(sale.endsAt)}" data-sale-code="${escape(sale.code)}"></script>` : ''}
  <link rel="stylesheet" href="${url('assets/site.css')}">
  <link rel="stylesheet" href="${url('assets/theme.css')}?v=${assetVersion('theme.css')}">
  <link rel="stylesheet" href="${url('assets/pages.css')}">
  ${path.startsWith('blog/') ? `<link rel="stylesheet" href="${url('assets/blog.css')}?v=${assetVersion('blog.css')}">` : ''}
  <link rel="stylesheet" href="${url('assets/redesign.css')}?v=${redesignVersion}">
  ${sale ? `<link rel="stylesheet" href="${url('assets/promotion.css')}?v=${assetVersion('promotion.css')}">` : ''}
  <script src="${url('assets/featured.js')}?v=${assetVersion('featured.js')}" defer></script>
  ${isHome ? `<script src="${url('assets/screenshot.js')}?v=${assetVersion('screenshot.js')}" defer></script>` : ''}
  ${article ? `<script src="${url('assets/share.js')}" defer></script>` : ''}
</head>
<body class="${kind}">
  <a class="skip-link" href="#main">Skip to content</a>
  ${saleBanner(base, site)}
  <header class="site-header wrap">
    <a class="brand" href="${url()}" aria-label="Trayage home"><picture><source data-dark-source media="(prefers-color-scheme: dark)" srcset="${url('assets/brand-violet/trayage-app-icon-dark-96.png')}"><img src="${url('assets/brand-violet/trayage-app-icon-96.png')}" width="43" height="43" alt=""></picture><span>Trayage<span class="brand-dot">.</span></span></a>
    ${landingPage ? '' : `<nav aria-label="Main navigation">
      <a href="${url('#how-it-works')}">How it works</a>
      <a href="${url('#pricing')}">Pricing</a>
      <a href="${url('blog/')}"${path.startsWith('blog/') ? ' aria-current="page"' : ''}>Blog</a>
      <a href="${url('support/')}"${path === 'support/' ? ' aria-current="page"' : ''}>Support</a>
    </nav>`}
    <div class="header-actions"><a class="header-cta" data-analytics-placement="header" href="${url('download/')}">${hasDownload(releases) ? 'Try Trayage for Mac' : 'Coming to Mac'} ${arrow}</a><details class="appearance-control" hidden><summary class="appearance-trigger" aria-label="Appearance: System"><svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg><span class="appearance-value">System</span><svg class="appearance-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg></summary><div class="appearance-menu" role="group" aria-label="Appearance"><p class="appearance-heading">Appearance</p>${['System','Light','Dark'].map(name=>`<button type="button" data-appearance="${name.toLowerCase()}" aria-pressed="${name==='System'}"><span>${name}</span><span class="appearance-check" aria-hidden="true">✓</span></button>`).join('')}</div></details></div>
  </header>
  <main id="main" tabindex="-1">${!landingPage && path && path !== '404.html' ? `<nav class="wrap breadcrumbs" aria-label="Breadcrumb"><ol>${breadcrumbItems(path, title, category).map((item, index, items) => `<li>${index === items.length - 1 ? `<span aria-current="page">${escape(item.name)}</span>` : `<a href="${url(item.path)}">${escape(item.name)}</a>`}</li>`).join('')}</ol></nav>` : ''}${body}</main>
  ${landingPage ? `<footer class="site-footer landing-footer wrap"><p>© 2026 ${publisherBrand} · Made by ${escape(site.publisher)}</p><nav aria-label="Footer navigation"><a href="${url('support/')}">Support</a><a href="${url('privacy/')}">Privacy</a><a href="${url('terms/')}">Purchase terms</a><a href="${url('refunds/')}">Refunds</a></nav></footer>` : `<footer class="site-footer wrap">
    <div class="footer-top"><div><a class="brand" href="${url()}"><picture><source data-dark-source media="(prefers-color-scheme: dark)" srcset="${url('assets/brand-violet/trayage-app-icon-dark-96.png')}"><img src="${url('assets/brand-violet/trayage-app-icon-96.png')}" width="36" height="36" alt=""></picture><span>Trayage<span class="brand-dot">.</span></span></a><p>Give Downloads a second look.</p></div><p class="publisher">A ${publisherCredit} app.<br>Made by ${escape(site.publisher)}.</p></div>
    <div class="footer-bottom"><p>© 2026 <a href="${escape(site.publisherURL)}">${publisherBrand}</a></p><nav aria-label="Footer navigation"><a href="${url('compare/')}">Why Trayage?</a><a data-analytics-placement="footer" href="${url('download/')}">Get Trayage</a><a href="${url('roadmap/')}">Planned features</a><a href="${url('blog/')}">Blog</a><a href="${url('about/')}">About</a><a href="${url('changelog/')}">Changelog</a><a href="${url('media-kit/')}">Media kit</a><a href="${url('support/')}">Support</a><a href="${url('privacy/')}">Privacy</a><a href="${url('terms/')}">Purchase terms</a><a href="${url('refunds/')}">Refunds</a></nav><div class="footer-contact">${site.links.x ? `<a href="${escape(site.links.x)}" rel="me" aria-label="Trayage on X"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zm-1.29 19.49h2.039L6.487 3.24H4.3z"/></svg> X</a>` : ''}${site.links.productHunt ? `<a href="${escape(site.links.productHunt)}">Product Hunt ${arrow}</a>` : ''}<a href="mailto:trayage@relaybyte.dev">Say hello ${arrow}</a></div></div>
    ${!site.publicationApproved ? '<p class="preview-footer">Local review preview · Not published · Policy text remains a draft</p>' : ''}
  </footer>
  <section class="launch-area wrap" aria-labelledby="launch-title">
    <div class="launch-strip"><div class="launch-label"><h2 class="eyebrow" id="launch-title">As featured in</h2><button class="launch-toggle" type="button" aria-pressed="false" aria-label="Pause featured badges" hidden>Pause <span aria-hidden="true">Ⅱ</span></button></div>
    <div class="launch-viewport"><div class="community-badges launch-badges">
      ${techTwitterBadge}
      <a href="https://buildhop.io/discover/trayage-c561c9c6-60cc-4549-81b2-83da959e4fba" target="_blank" rel="noopener noreferrer">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://buildhop.io/api/badges/launch/c561c9c6-60cc-4549-81b2-83da959e4fba?theme=dark">
          <img src="https://buildhop.io/api/badges/launch/c561c9c6-60cc-4549-81b2-83da959e4fba?theme=light" alt="Trending on BuildHop: Trayage" width="236" height="52" style="max-width:100%;height:auto" />
        </picture>
      </a>
      ${site.links.launchNest ? `<a class="launchnest-badge" href="${escape(site.links.launchNest)}" target="_blank" rel="noopener noreferrer"><img class="badge-light" src="https://launchnest.io/badge/trayage.svg?variant=featured&amp;theme=light" alt="Trayage on LaunchNest" width="220" height="56" loading="lazy" decoding="async" referrerpolicy="no-referrer"><img class="badge-dark" src="https://launchnest.io/badge/trayage.svg?variant=featured" alt="Trayage on LaunchNest" width="220" height="56" loading="lazy" decoding="async" referrerpolicy="no-referrer"></a>` : ''}
<a href="https://www.tinyshelf.co/?ref=trayage.app" title="Featured on TinyShelf">
  <img src="https://www.tinyshelf.co/badge/tinyshelf-badge-dark-f4d1216a.svg"
       alt="Featured on TinyShelf" width="216" height="64"/>
</a>
      <a href="https://letslaunch.today/product/trayage" target="_blank" rel="noopener">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://letslaunch.today/badge/trayage.svg?theme=dark">
          <img src="https://letslaunch.today/badge/trayage.svg" alt="Trayage on LetsLaunch" width="250" height="54" />
        </picture>
      </a>
      <a href="https://www.scrolllaunch.com/products/trayage?ref=badge" target="_blank" rel="noopener">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://www.scrolllaunch.com/api/badge/trayage?theme=dark">
          <img src="https://www.scrolllaunch.com/api/badge/trayage" alt="Featured on ScrollLaunch" width="220" height="48" loading="lazy" />
        </picture>
      </a>
      <a href="https://founderbattle.com/product/trayage?fb_badge=636391c548e344618c0ef26a9a4762c1" target="_blank" rel="noopener noreferrer" aria-label="Competing on Founder Battle">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://founderbattle.com/badges/competing.svg">
          <img src="https://founderbattle.com/badges/competing-coral.svg" alt="Competing on Founder Battle" width="184" height="48">
        </picture>
      </a>
      <a class="macbase-badge" href="https://macbase.app/apps/trayage?ref=badge" target="_blank" rel="noopener">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="${url('assets/badges/macbase-dark.svg')}">
          <img src="${url('assets/badges/macbase-light.svg')}" alt="Trayage is featured on MacBase" width="313" height="100" />
        </picture>
      </a>
      <a class="peerpush-badge" href="https://peerpush.com/p/trayage" target="_blank" rel="noopener">
        <img src="https://peerpush.com/p/trayage/badge.png" alt="Trayage on PeerPush" style="width: 230px;" />
      </a>
      <a class="launched-tools-badge" href="https://launched.tools/tools/trayage" target="_blank" rel="noopener">
        <span class="launched-tools-icon" aria-hidden="true"><svg width="13" height="13" viewBox="128 120 264 264"><path d="M214 120 L392 120 L392 298 Z" fill="#15170F"/><path d="M156 356 L322 190" stroke="#15170F" stroke-width="78" fill="none"/></svg></span>
        <span class="launched-tools-copy"><span class="launched-tools-title">Featured on launched.tools</span><span class="launched-tools-status">REVIEWED ✓</span></span>
      </a>
      <a class="macpip-badge" href="https://macpip.com/apps/trayage?ref=badge" target="_blank" rel="noopener">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://macpip.com/badge-dark.svg">
          <img src="https://macpip.com/badge-listed.svg" width="190" height="52" alt="Listed on MacPip">
        </picture>
      </a>
      <a href="https://macbrowse.com/utilities/trayage" target="_blank" rel="noopener">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://macbrowse.com/badge/listed-dark.svg?claim=macbrowse-verify-d04fc5623aaa2b5d9b2f9994">
          <img src="https://macbrowse.com/badge/listed-light.svg?claim=macbrowse-verify-d04fc5623aaa2b5d9b2f9994" alt="Listed on Mac Browse" width="220" height="48">
        </picture>
      </a>
      <a class="dropyoururl-badge" href="https://dropyoururl.app/?ref=_l5B-z1a0oqQ5Lhs" target="_blank" rel="noopener" title="Dropped on dropyoururl">
        <picture>
          <source data-dark-source media="(prefers-color-scheme: dark)" srcset="https://dropyoururl.app/badge/_l5B-z1a0oqQ5Lhs.svg?theme=dark">
          <img src="https://dropyoururl.app/badge/_l5B-z1a0oqQ5Lhs.svg" alt="Dropped on dropyoururl" width="168" height="48" style="display:inline-block">
        </picture>
      </a>
    </div></div></div>
  </section>
  `}
  ${site.analytics?.enabled ? `<script src="${url('assets/attribution.js')}?v=${assetVersion('attribution.js')}" data-attribution-origin="${escape(site.origin)}" data-attribution-base="${escape(base)}" data-attribution-checkout="${escape(site.links.oneTime)}" data-attribution-placements="${escape(JSON.stringify(placements))}" defer></script>
  <script src="${url('assets/analytics.js')}?v=${assetVersion('analytics.js')}" data-analytics-origin="${escape(site.origin)}" data-analytics-embed="${escape(site.analytics.embedURL)}" defer></script>` : ''}
</body>
</html>`;
  return addLinkTracking(html, site);
}

export function policyPage({ title, intro, sections, base, path, site, effective = site.effective, informational = false }) {
  return `<div class="wrap document-header"><a class="eyebrow back-link" href="${base}">← Back to Trayage</a><h1>${title}</h1><p class="lede">${intro}</p><p class="document-meta">Publisher: ${escape(site.publisher)}${site.publisherBrand ? ` · ${escape(site.publisherBrand)}` : ''} <span aria-hidden="true">/</span> ${informational ? 'About Trayage' : site.policiesApproved ? `Effective ${effective}` : `Draft reviewed ${site.reviewed}`}</p></div>
  <div class="wrap document-layout"><aside class="document-sidebar"><nav aria-label="On this page"><p class="eyebrow">On this page</p>${sections.map(s => `<a href="#${s.id}">${s.title}</a>`).join('')}</nav><a class="text-link" href="${base}support/">Need a hand? ${arrow}</a></aside><article class="prose" aria-label="${escape(title)}">
  ${!informational && !site.policiesApproved ? '<div class="draft-notice"><strong>Draft for review</strong><p>This text describes the current prelaunch build and proposed purchase policies. It is not an effective agreement. Checkout is closed on this site while the release and final policies are reviewed.</p></div>' : ''}
  ${sections.map(s=>`<section id="${s.id}"><h2>${s.title}</h2>${s.content}</section>`).join('')}
  <div class="related-links"><a href="${base}privacy/"${path==='privacy/'?' aria-current="page"':''}>Privacy</a><a href="${base}terms/"${path==='terms/'?' aria-current="page"':''}>Purchase terms</a><a href="${base}refunds/"${path==='refunds/'?' aria-current="page"':''}>Refunds</a></div></article></div>`;
}
