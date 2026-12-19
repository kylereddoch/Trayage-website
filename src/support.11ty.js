import { support } from './pages.mjs';

export const data = {
  "layout": "base.11ty.js",
  "permalink": "/support/index.html",
  "path": "support/",
  "title": "Support",
  "seoTitle": "Mac Compatibility, Reminders & License Help — Trayage",
  "description": "Check Mac compatibility, set a Downloads size alert, learn how duplicate checks work or get help with your Trayage trial, license and devices.",
  "kind": "",
  "tags": [
    "sitePages"
  ],
  "updated": "2026-12-18",
  "order": 1
};

export default function ({ base, site, releases }) {
  return support(base, site, releases);
}
