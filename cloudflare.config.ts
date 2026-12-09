import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  accountId: '6c9a0ce4a2d65f6d1ea4d95d5522204e',
  worker: {
    name: 'trayage-website',
    compatibilityDate: '2026-12-09',
    entrypoint: './cloudflare/media.mjs',
    env: { ASSETS: bindings.assets() },
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
      runWorkerFirst: ['/assets/media/*.mp4']
    },
    workersDev: true,
    domains: ['trayage.app', 'www.trayage.app'],
    observability: {
      enabled: true,
      headSamplingRate: 0.01,
      redactQueryString: true,
      traces: { enabled: true, headSamplingRate: 0.01 }
    }
  }
});
