import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

// Retry the same validated artifact; never rebuild between attempts.
const retryDelays = [30_000, 60_000, 120_000, 240_000];
const cli = fileURLToPath(new URL('../node_modules/cf/bin/cf', import.meta.url));

export function isTransientDeploymentError(output) {
  const text = stripVTControlCharacters(output);
  const statuses = [...text.matchAll(/\bHTTP(?:\/[\d.]+)?\s+([45]\d{2})\b|\b([45]\d{2})\s+(?:Bad Request|Unauthorized|Forbidden|Not Found|Too Many Requests|Internal Server Error|Bad Gateway|Service Unavailable|Gateway Timeout)\b/gi)]
    .map(match => Number(match[1] || match[2]));
  // A permanent API error wins even if other output mentions a transient error.
  if (statuses.some(status => status < 500 && status !== 429)) return false;
  return statuses.some(status => status === 429 || status >= 500)
    || /\b(?:ECONNRESET|ETIMEDOUT|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT|UND_ERR_HEADERS_TIMEOUT)\b/.test(text);
}

function runCloudflare(args) {
  return new Promise((resolveResult, reject) => {
    const child = spawn(process.execPath, [cli, 'deploy', '--prebuilt', ...args], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, CF_SEND_TELEMETRY: 'false' }
    });
    let output = '';
    const capture = (stream, chunk) => {
      stream.write(chunk);
      output = (output + chunk.toString()).slice(-65_536);
    };
    child.stdout.on('data', chunk => capture(process.stdout, chunk));
    child.stderr.on('data', chunk => capture(process.stderr, chunk));
    child.on('error', reject);
    child.on('close', (code, signal) => resolveResult({ code, signal, output }));
  });
}

export async function deployWithRetry({ run, wait = sleep, log = console.log, delays = retryDelays }) {
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    log(`Cloudflare deployment attempt ${attempt + 1}/${delays.length + 1}`);
    const result = await run();
    if (result.code === 0) return 0;
    const exitCode = result.code || 1;
    if (result.signal || !isTransientDeploymentError(result.output)) {
      log('Deployment stopped. This failure is not eligible for automatic retry.');
      return exitCode;
    }
    if (attempt === delays.length) {
      log('Cloudflare deployment still failed after all retries. Check the API error above and https://www.cloudflarestatus.com/.');
      return exitCode;
    }
    log(`Transient Cloudflare deployment failure. Retrying the same build in ${delays[attempt] / 1000} seconds.`);
    await wait(delays[attempt]);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.length && !(args.length === 1 && args[0] === '--dry-run')) {
    console.error('Usage: node scripts/deploy-cloudflare.mjs [--dry-run]');
    process.exitCode = 1;
  } else {
    try {
      process.exitCode = await deployWithRetry({ run: () => runCloudflare(args) });
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
