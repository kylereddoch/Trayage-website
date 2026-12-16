import { mkdir, copyFile, readdir, stat, readFile } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { bindings } from 'cf/config';
import { cleanBuildOutputDir, writeAssets, writeRootConfig, writeWorkerConfig, getWorkerBundleDir, readBuildOutput } from '@cloudflare/build-output-utils';
import config from '../cloudflare.config.ts';

const root = resolve('.');
const buildInfo = JSON.parse(await readFile(resolve('dist/build-info.json'), 'utf8'));
if (buildInfo.releasePreview) throw new Error('Local release previews cannot be packaged for publication. Run a production build first.');
let files = 0;
const mediaSizes = {};
async function checkAssets(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await checkAssets(path);
    else {
      files++;
      const size = (await stat(path)).size;
      if (size > 25 * 1024 * 1024) throw new Error(`Cloudflare's 25 MiB asset limit exceeded: ${path}`);
      if (path.endsWith('.mp4')) mediaSizes['/' + relative(resolve('dist'), path).split('\\').join('/')] = size;
    }
  }
}
await checkAssets(resolve('dist'));
if (files > 20_000) throw new Error('Cloudflare Free allows at most 20,000 assets.');
await cleanBuildOutputDir(root);
await writeRootConfig({ root, settings: { accountId: config.accountId }, buildContext: { isPreview: false }, producer: { name: 'trayage-eleventy', version: '1' } });
await writeAssets({ root, sourceDirectory: resolve('dist') });
const bundle = getWorkerBundleDir(root);
await mkdir(bundle, { recursive: true });
await copyFile(resolve(config.worker.entrypoint), join(bundle, 'media.mjs'));
const worker = { ...config.worker, env: { ...config.worker.env, MEDIA_SIZES: bindings.json(mediaSizes) } };
await writeWorkerConfig({ root, config: worker, manifest: { type: 'complete', mainModule: 'media.mjs', modules: { 'media.mjs': { type: 'esm' } } } });
await readBuildOutput(root);
console.log(`Prepared ${files} assets and the video range handler for Cloudflare.`);
