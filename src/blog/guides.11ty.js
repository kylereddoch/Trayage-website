import { blogIndex } from '../_lib/blog.js';
export const data = { layout: 'base.11ty.js', permalink: '/blog/guides/index.html', path: 'blog/guides/', title: 'Mac Storage & Downloads Cleanup Guides', seoTitle: 'Mac Storage & Downloads Cleanup Guides — Trayage', description: 'Mac storage full? Start with practical guides to finding large downloads, reviewing old installers and ZIP files, and keeping the files you need.', tags: ['sitePages'], order: 10, updated: '2026-12-15' };
export default function (data) { return blogIndex({ ...data, guides: true }); }
