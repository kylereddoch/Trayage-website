import { blogIndex } from '../_lib/blog.js';
export const data = { layout: 'base.11ty.js', permalink: '/blog/guides/index.html', path: 'blog/guides/', title: 'Mac Storage & Downloads Cleanup Guides', seoTitle: 'Mac Storage & Downloads Cleanup Guides — Trayage', description: 'Find large downloads, compare likely duplicates, review DMG and PKG installers and set a folder-size alert. Practical guides to freeing up Mac storage.', tags: ['sitePages'], order: 10, updated: '2026-12-18' };
export default function (data) { return blogIndex({ ...data, guides: true }); }
