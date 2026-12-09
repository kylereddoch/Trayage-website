# Cloudflare hosting

The Eleventy site is prepared for Cloudflare Workers Static Assets. GitHub remains the source repository and runs the existing tests, publication guard, and approved-roadmap synchronization before deploying.

## Build and deploy

Use Node.js 22 or later and the committed npm lockfile:

```sh
npm ci
npm test
REQUIRE_PUBLICATION_APPROVAL=1 SITE_BASE_PATH='' npm run build
npm run build:cloudflare
CF_SEND_TELEMETRY=false npx cf deploy --prebuilt --dry-run
CF_SEND_TELEMETRY=false npx cf deploy --prebuilt
```

`build:cloudflare` packages the existing `dist` output using Cloudflare's pinned Build Output utilities. It checks the Free plan's 20,000-file and 25 MiB-per-file limits. It copies the Sparkle feed unchanged.

Ordinary pages, images, styles, scripts, and the update feed are served directly as static assets. Only `/assets/media/*.mp4` invokes the Worker. Cloudflare's static service does not implement byte ranges; `cloudflare/media.mjs` streams exact partial responses for Safari and video seeking without buffering the complete video. File sizes are generated from the assets in the same deployment. These video requests use the account's shared Workers request allowance; other static requests are free and unlimited.

The `workers.dev` address sends `X-Robots-Tag: noindex`. Website analytics already require the production hostname and respect the existing opt-out.

## Automatic publishing

`.github/workflows/pages.yml` preserves pushes to `main`, manual runs, and approved roadmap issue events. Tests and the publication build must succeed before the deployment step receives credentials. Build work remains in GitHub Actions, outside Cloudflare's build-minute allowance.

Repository secrets required:

- `CLOUDFLARE_ACCOUNT_ID`: the account that owns `trayage.app`.
- `CLOUDFLARE_API_TOKEN`: a deployment token restricted to that account. Grant Account / Workers Scripts / Edit and Account / Account Settings / Read. If the deployment also manages custom domains, grant Zone / Workers Routes / Edit and Zone / Zone / Read restricted to `trayage.app`.

Keep token values in GitHub Actions secrets, never in source, command history, or documentation. The existing local Cloudflare OAuth login supports manual deployment but is not an unattended CI credential.

## Cutover checklist

1. Verify the preview, including byte-range responses and exact Sparkle feed bytes.
2. Configure the GitHub secrets and verify an automatic deployment from the migration branch before merging.
3. Save the existing website DNS records and Pages settings for recovery.
4. Add `trayage.app` and `www.trayage.app` to `worker.domains`; replace only the website's GitHub Pages A/AAAA/CNAME records during custom-domain activation. Preserve mail and verification records.
5. Preserve the existing Cloudflare response-header rules. Configure a `www` to apex redirect preserving path and query parameters.
6. Verify valid TLS, HTTP 200 pages, redirects, 404s, analytics opt-out, checkout attribution, video ranges, and the signed update feed on the real domain.
7. Remove the GitHub Pages custom domain once Cloudflare serves the site successfully. Verify the next `main` deployment through GitHub Actions.

## Current migration state

Prepared December 9, 2026 from published commit `b5f50043e5ff482e4ddf3dd2e357c59f81c0ad34` in an isolated worktree. The original checkout's unfinished edits are not part of this migration.

Cloudflare preview: https://trayage-website.kylereddoch.workers.dev

Production domain cutover and unattended deployment credentials are still pending. The old GitHub Pages certificate expired December 9, 2026, at 19:33:39 UTC. Cloudflare Full (strict) remains enabled.
