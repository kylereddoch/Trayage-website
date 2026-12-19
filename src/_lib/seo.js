import { channelIsLive } from './releases.js';
import { breadcrumbItems, listedPosts, contentDate } from './content-index.js';

export const appDescription = 'Review large Mac downloads and old installers for free. Trayage checks likely duplicates locally by default. You choose what moves to Trash.';

export const isIndexable = (site, path, noindex = false) => Boolean(site.publicationApproved && site.origin && path !== '404.html' && !noindex);
export const absoluteURL = (site, base, path = '') => new URL(`${base}${path}`, site.origin).href;
// JSON is embedded in HTML: a literal closing script tag must never end the block.
export const serializeSchema = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');

export function structuredData({ site, releases, base, path, title, description, article, published, updated, category, collections, faqs, articleImage, articleText, landingPage = false }) {
  const url = part => absoluteURL(site, base, part);
  const home = url('');
  const canonical = url(path);
  const publisher = { '@type': 'Person', '@id': `${home}#publisher`, name: site.publisher, url: url('about/') };
  const website = { '@type': 'WebSite', '@id': `${home}#website`, url: home, name: site.name, description: appDescription, inLanguage: 'en-US', publisher: { '@id': publisher['@id'] } };
  const page = {
    '@type': path === 'support/' ? ['ContactPage', 'FAQPage'] : path === 'about/' ? 'AboutPage' : ['blog/', 'blog/guides/', 'blog/product-news/'].includes(path) ? 'CollectionPage' : 'WebPage',
    '@id': `${canonical}#webpage`, url: canonical, name: title, description,
    inLanguage: 'en-US', isPartOf: { '@id': website['@id'] },
    publisher: { '@id': publisher['@id'] },
    ...(updated ? { dateModified: contentDate(updated) } : {})
  };
  const graph = [publisher, website, page];
  const blog = { '@type': 'Blog', '@id': `${url('blog/')}#blog`, url: url('blog/'), name: 'Trayage Blog', inLanguage: 'en-US', publisher: { '@id': publisher['@id'] }, isPartOf: { '@id': website['@id'] } };
  if (path.startsWith('blog/')) graph.push(blog);
  if (path === 'about/') page.mainEntity = { '@id': publisher['@id'] };
  if (faqs?.length) {
    const questions = faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    if (path === 'support/') page.mainEntity = questions;
    else {
      page.hasPart = { '@id': `${canonical}#faq` };
      graph.push({ '@type': 'FAQPage', '@id': `${canonical}#faq`, url: `${canonical}#faq-title`, isPartOf: { '@id': page['@id'] }, mainEntity: questions });
    }
  }
  if (['blog/', 'blog/guides/', 'blog/product-news/'].includes(path)) {
    const filter = path === 'blog/guides/' ? 'Guides' : path === 'blog/product-news/' ? 'Product news' : '';
    const posts = listedPosts(collections?.posts, filter);
    const list = { '@type': 'ItemList', '@id': `${canonical}#articles`, numberOfItems: posts.length,
      itemListElement: posts.map((post, index) => ({ '@type': 'ListItem', position: index + 1, url: url(post.data.path), name: post.data.title })) };
    page.mainEntity = { '@id': list['@id'] };
    page.about = { '@id': blog['@id'] };
    graph.push(list);
  }
  if (article) {
    const post = {
      '@type': 'BlogPosting', '@id': `${canonical}#article`,
      headline: title, description, url: canonical,
      mainEntityOfPage: { '@id': page['@id'] },
      author: { '@type': 'Person', '@id': publisher['@id'], name: site.publisher, url: publisher.url }, publisher: { '@id': publisher['@id'] },
      isPartOf: { '@id': blog['@id'] },
      ...(articleImage ? { image: url(articleImage) } : {}),
      inLanguage: 'en-US', articleSection: category,
      ...(articleText ? { wordCount: articleText.split(/\s+/).filter(Boolean).length } : {}),
      datePublished: contentDate(published),
      dateModified: contentDate(updated || published)
    };
    page.mainEntity = { '@id': post['@id'] };
    graph.push(post);
  }
  if (path && !landingPage) {
    const breadcrumb = {
      '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`,
      itemListElement: breadcrumbItems(path, title, category).map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: url(item.path) }))
    };
    page.breadcrumb = { '@id': breadcrumb['@id'] };
    graph.push(breadcrumb);
  }
  // Only pages describing the app and its offer carry software markup.
  if (path === '' || path === 'download/') {
    const app = {
      '@type': 'SoftwareApplication', '@id': `${home}#app`, name: site.name,
      url: home, description: appDescription, applicationCategory: 'UtilitiesApplication',
      operatingSystem: `macOS ${releases.minimumMacOS} or later`,
      image: url('assets/brand-violet/trayage-app-icon-256.png'),
      screenshot: url('assets/brand-violet/overview-light.png'),
      mainEntityOfPage: { '@id': `${home}#webpage` },
      author: { '@id': publisher['@id'] },
      publisher: { '@id': publisher['@id'] },
      sameAs: [site.links.x, site.links.productHunt].filter(Boolean),
      featureList: ['Free Downloads folder review', 'Check DMG names against apps in Applications', 'Likely duplicate candidates by normalized filename and size', 'Local duplicate-content comparison with SHA-256, enabled by default', 'Old and large file review', 'Optional folder-size reminders', 'Local file analysis', 'Move selected files to Trash after confirmation']
    };
    if (channelIsLive(releases, 'direct')) {
      app.softwareVersion = releases.direct.version;
      app.processorRequirements = releases.direct.architectures.replace(' + ', ' or ');
      app.downloadUrl = releases.direct.url;
      if (site.checkoutEnabled) app.offers = {
        '@type': 'Offer', '@id': `${home}#direct-license`, name: 'Trayage direct license', url: url('download/'), price: site.pricing.oneTimeUSD,
        priceCurrency: 'USD', availability: 'https://schema.org/InStock',
        seller: { '@id': publisher['@id'] },
        description: `Free file review. One-time direct license for up to ${site.pricing.directDeviceLimit} active Macs, including ${site.pricing.majorVersion}.x updates. Optional ${site.pricing.trialDays}-day trial with no automatic charge.`
      };
    }
    if (channelIsLive(releases, 'appStore')) {
      app.installUrl = releases.appStore.url;
      app.sameAs.push(releases.appStore.url);
      if (!app.softwareVersion) app.softwareVersion = releases.appStore.version;
    }
    page.mainEntity = { '@id': app['@id'] };
    page.about = { '@id': app['@id'] };
    website.about = { '@id': app['@id'] };
    const faq = graph.find(node => node['@type'] === 'FAQPage');
    if (faq) faq.about = { '@id': app['@id'] };
    graph.push(app);
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
