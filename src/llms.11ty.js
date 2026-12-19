import { absoluteURL, appDescription, isIndexable } from './_lib/seo.js';
import { channelIsLive, directPriceSummary } from './_lib/releases.js';

export const data = {
  permalink: ({ site }) => site.publicationApproved ? '/llms.txt' : false,
  eleventyExcludeFromCollections: true
};

const plain = value => String(value).replace(/[\r\n]+/g, ' ').replace(/([\\\[\]])/g, '\\$1');

export default function ({ site, releases, base, collections }) {
  if (!site.publicationApproved) return '';
  const url = path => absoluteURL(site, base, path);
  const link = (title, path, note) => `- [${plain(title)}](${url(path)}): ${plain(note)}`;
  const available = key => channelIsLive(releases, key)
    ? `Available, version ${releases[key].version}` : 'In preparation; not publicly available';
  // Never expose draft-preview content through this public machine-readable index.
  const guides = (collections.sitePages || [])
    .filter(page => page.data.article && page.data.category === 'Guides' && !page.data.draft && isIndexable(site, page.data.path, page.data.noindex))
    .sort((a, b) => Number(Boolean(b.data.featured)) - Number(Boolean(a.data.featured)) || b.date - a.date);
  return `# ${site.name}

> ${appDescription}

Trayage reviews eligible files locally at the top level of a folder you choose on macOS ${releases.minimumMacOS} or later. Suggestions include DMG installers, possible repeat downloads, and large or older files, with reasons to review them. Only DMGs get a check for a similarly named app in Applications. PKG files can still appear because of their age or size. Suggestions do not mean a file is unnecessary. Trayage 1.1 groups likely duplicates by normalized filename and size, then compares their contents locally with SHA-256 when content comparison is enabled. This is on by default in both editions and can be turned off in Review Settings. An unavailable comparison is not a verified match. This is not a whole-disk or exhaustive duplicate search. Matching contents does not mean a copy is unnecessary. Renamed copies may be missed.

With Trayage running and notifications allowed, an optional folder-size reminder can alert you when Downloads reaches a limit you choose, such as 10 GB. The size total can include subfolders. Review stays at the top level. A reminder never selects or removes files.

You select files and confirm before Trayage moves them to Trash. Moving to Trash is not permanent deletion. Trayage does not empty the Trash. Space from those files becomes available after you empty Trash yourself. Displayed file sizes and optional folder-size measurements are not guarantees of disk space recovered. Trayage does not clean System Data or scan the entire disk.

File review is free. An optional ${site.pricing.trialDays}-day cleanup trial has no automatic charge; Apple trial eligibility applies to the App Store edition.

Direct edition: ${available('direct')}. Hardware: ${releases.direct.architectures}. Direct license: ${directPriceSummary(releases, site)}; up to ${site.pricing.directDeviceLimit} active Macs.

Mac App Store edition: ${available('appStore')}. ${channelIsLive(releases, 'appStore') ? 'Free download' : 'Planned free download'} with a separate US$${site.pricing.oneTimeUSD} one-time in-app unlock; the store shows local pricing. Direct licenses and Apple purchases are separate and do not unlock the other edition.

Version ${site.pricing.majorVersion}.x updates are included. Future major upgrades are optional, with discounted pricing for owners. TestFlight features and roadmap plans are not claims about the current public release. Consult the download page and changelog for current availability.

## Product and purchasing

${link('Trayage overview', '', 'What Trayage does, actual app walkthrough, pricing, and common questions.')}
${link('Download and editions', 'download/', 'Current versions, system requirements, trial, purchases, and beta testing.')}
${link('Compare Mac cleanup tools', 'compare/', 'Compare guided review in Trayage with Finder, macOS Storage, DaisyDisk, Hazel, Tidey and CleanMyMac. Published by Trayage’s developer.')}
${link('Purchase terms', 'terms/', 'License, included updates, and separate purchase channels.')}
${link('Refund policy', 'refunds/', 'Direct purchase policy and Apple-managed refunds.')}

## Workflows

${link('Trayage for freelancers', 'for-freelancers/', 'Review large client exports, ZIP archives, and installers taking up Mac storage.')}
${link('Trayage for students', 'for-students/', 'Review lecture recordings and downloads taking up MacBook storage while keeping required coursework.')}
${link('Trayage for Mac developers', 'for-developers/', 'Review large SDK archives and Mac installers, with version, offline, and storage checks.')}

## Help and product status

${link('Support', 'support/', 'Mac compatibility, folder-size alerts, file review, licenses and support.')}
${link('Privacy', 'privacy/', 'Local file analysis and the services used for purchases, support, and website analytics.')}
${link('Changelog', 'changelog/', 'Release history; distinguish public releases from prereleases.')}
${link('Roadmap', 'roadmap/', 'Planned, in-progress, beta, and completed work; not a list of currently shipped features.')}

## Guides

${guides.map(page => link(page.data.title, page.data.path, page.data.description || 'Published guide to reviewing files on Mac.')).join('\n')}

## Optional

${link('Media kit', 'media-kit/', 'Product facts, screenshots with sample files, app icons and press contact.')}

${link('Blog', 'blog/', 'Published Mac storage and Downloads cleanup guides, plus product news.')}
${link('About Trayage', 'about/', 'Developer and editorial background.')}
`;
}
