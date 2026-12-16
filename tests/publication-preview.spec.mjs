import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import site from '../src/_data/site.json' with { type: 'json' };
import renderBuildInfo from '../src/build-info.11ty.js';

function buildInfo(mode, flag) {
  const before = [process.env.ELEVENTY_RUN_MODE, process.env.TRAYAGE_PREVIEW_DRAFTS];
  const keys = ['ELEVENTY_RUN_MODE', 'TRAYAGE_PREVIEW_DRAFTS'];
  try {
    [mode, flag].forEach((value, i) => {
      if (value === undefined) delete process.env[keys[i]];
      else process.env[keys[i]] = value;
    });
    return renderBuildInfo({site, base:'/', collections:{sitePages:[]}});
  } finally {
    before.forEach((value, i) => {
      if (value === undefined) delete process.env[keys[i]];
      else process.env[keys[i]] = value;
    });
  }
}

test('only explicit draft-serving output is marked as a local publication preview', () => {
  expect(JSON.parse(buildInfo('serve', '1')).releasePreview).toBe(true);
  for (const [mode, flag] of [['build','1'],['watch','1'],['serve',undefined],['serve','0'],[undefined,'1']]) {
    expect(JSON.parse(buildInfo(mode, flag)).releasePreview).toBeUndefined();
  }
});

test('Cloudflare packaging refuses local publication-preview output before writing assets', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'trayage-preview-packaging-'));
  try {
    mkdirSync(join(cwd, 'dist'));
    writeFileSync(join(cwd, 'dist/build-info.json'), buildInfo('serve','1'));
    expect(() => execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-cloudflare.mjs', import.meta.url))], {cwd, encoding:'utf8', stdio:'pipe'}))
      .toThrow(/Local release previews cannot be packaged for publication/);
  } finally {
    rmSync(cwd, {recursive:true, force:true});
  }
});
