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
npm run deploy:cloudflare
```

`build:cloudflare` packages the existing `dist` output using Cloudflare's pinned Build Output utilities. It checks the Free plan's 20,000-file and 25 MiB-per-file limits. It copies the Sparkle feed unchanged.

Ordinary pages, images, styles, scripts, and the update feed are served directly as static assets. Only `/assets/media/*.mp4` invokes the Worker. Cloudflare's static service does not implement byte ranges; `cloudflare/media.mjs` streams exact partial responses for Safari and video seeking without buffering the complete video. File sizes are generated from the assets in the same deployment. These video requests use the account's shared Workers request allowance; other static requests are free and unlimited.

The `workers.dev` address sends `X-Robots-Tag: noindex`. Website analytics already require the production hostname and respect the existing opt-out.

## Automatic publishing

`.github/workflows/pages.yml` preserves pushes to `main`, manual runs, and approved roadmap issue events. Tests and the publication build must succeed before the deployment step receives credentials. Build work remains in GitHub Actions, outside Cloudflare's build-minute allowance.

The deploy command uses the pinned local Cloudflare CLI and retries the same prebuilt output after temporary API or connection failures. It makes at most five attempts, waiting 30, 60, 120, and 240 seconds between failures. HTTP 429/5xx and recognized temporary connection errors are retryable; authentication, permissions, invalid configuration, cancelled commands, and unrecognized errors stop immediately. Exhausting retries still fails the workflow. The deployment step has a 15-minute limit. `npm run deploy:cloudflare -- --dry-run` validates this command without publishing.

On December 15, two production deployment attempts failed with error 10013 / HTTP 500 despite passing builds and tests. [Cloudflare's Workers API incident](https://www.cloudflarestatus.com/incidents/opouehn312z5) was reported between the two failures and marked resolved at 18:47 UTC. The retry handling prevents a brief provider error from requiring a manual release; it does not bypass the publication guard or hide a lasting outage. After a longer incident is resolved, use GitHub Actions **Re-run failed jobs** to retry the affected release.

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

Production moved to Cloudflare on December 9, 2026. Both `trayage.app` and `www.trayage.app` are Worker custom domains with Cloudflare-managed DNS and certificates. The nine GitHub Pages website records were replaced; all seven mail and verification records were preserved. The GitHub Pages custom domain was removed. Cloudflare Full (strict) remains enabled.

The old GitHub Pages certificate expired December 9, 2026, at 19:33:39 UTC, causing Cloudflare error 526. Hosting the site directly on Cloudflare removes that separate origin certificate dependency.

GitHub Actions has the account ID and a dedicated, encrypted deployment token. The token has Workers Scripts Edit and Account Settings Read for the owning account, plus Workers Routes Edit and Zone Read restricted to `trayage.app`. The complete migration-branch pipeline passed all 90 tests, the publication guard, deployment validation, and deployment: https://github.com/kylereddoch/Trayage-website/actions/runs/48404130058. Main pushes use this same workflow.

The zone's `Trayage canonical redirects` ruleset redirects HTTP and `www` directly to HTTPS on the apex, preserving the path and query string. Its ID is `793f950845604c2c947043b6691ba86e`. The original response-header ruleset was preserved unchanged.

Live verification passed for the homepage, download, privacy, blog, roadmap, support, sitemap, robots, canonical redirects, and real 404 responses. Production remains indexable; the workers.dev preview sends `X-Robots-Tag: noindex`. All four MP4s passed probe, seek, suffix, and invalid-range checks. The 38-second walkthrough played in a browser without errors. Checkout attribution and the Tinylytics opt-out were also verified in the browser without making a purchase.

The Sparkle appcast matches `public/updates/appcast.xml` byte-for-byte (SHA-256 `897fe007ce7bf9c04202294283a033f04c6b0f7c9130a986e78582ff364b6a66`). App installers remain on GitHub Releases.

Recovery snapshots are local and ignored under `.cloudflare/`: `pre-cutover-2026-12-09.json`, `github-pages-before.json`, and `live-verification-2026-12-09.json`. Prefer deploying a known-good repository revision to Cloudflare for rollback; reverting DNS to GitHub Pages alone would restore the expired-origin-certificate problem.
