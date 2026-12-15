import { test, expect } from '@playwright/test';
import { deployWithRetry, isTransientDeploymentError } from '../scripts/deploy-cloudflare.mjs';

const serverFailure = { code: 1, output: '│ [10013] An unknown error has occurred.\n│ 500 Internal Server Error' };
const success = { code: 0, output: 'Deploy complete' };

async function simulate(results) {
  let attempts = 0;
  const waits = [];
  const logs = [];
  const code = await deployWithRetry({
    run: async () => results[Math.min(attempts++, results.length - 1)],
    wait: async delay => { waits.push(delay); },
    log: message => logs.push(message)
  });
  return { code, attempts, waits, logs };
}

test('successful Cloudflare deployment finishes without waiting or redeploying', async () => {
  expect(await simulate([success])).toMatchObject({ code: 0, attempts: 1, waits: [] });
});

test('Cloudflare 10013 HTTP 500 retries the validated build and stops on recovery', async () => {
  expect(await simulate([serverFailure, serverFailure, success])).toMatchObject({ code: 0, attempts: 3, waits: [30_000, 60_000] });
});

test('a persistent Cloudflare outage remains a failed deployment after bounded retries', async () => {
  const result = await simulate([serverFailure]);
  expect(result).toMatchObject({ code: 1, attempts: 5, waits: [30_000, 60_000, 120_000, 240_000] });
  expect(result.logs.at(-1)).toContain('failed after all retries');
});

test('rate limits, gateway errors and temporary connection failures are retryable', () => {
  for (const message of ['429 Too Many Requests', 'HTTP 502', '\u001b[31m503 Service Unavailable\u001b[0m', '504 Gateway Timeout', 'read ECONNRESET', 'getaddrinfo EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT']) {
    expect(isTransientDeploymentError(message), message).toBe(true);
  }
});

test('authentication, invalid configuration and unrelated numbers are not retried', async () => {
  for (const output of ['401 Unauthorized', '403 Forbidden', 'HTTP 400', 'Invalid configuration: missing entrypoint', 'Uploaded 500 files\nInvalid binding', '[10013] An unknown error', 'HTTP 503\n403 Forbidden']) {
    expect(await simulate([{ code: 2, output }]), output).toMatchObject({ code: 2, attempts: 1, waits: [] });
  }
});

test('a permanent error after a temporary failure stops further attempts', async () => {
  expect(await simulate([serverFailure, { code: 2, output: '403 Forbidden' }, success])).toMatchObject({ code: 2, attempts: 2, waits: [30_000] });
});

test('cancelled or unstartable deployment commands are never retried', async () => {
  expect(await simulate([{ ...serverFailure, code: null, signal: 'SIGTERM' }])).toMatchObject({ code: 1, attempts: 1, waits: [] });
  let attempts = 0;
  await expect(deployWithRetry({
    run: async () => { attempts++; throw new Error('spawn ENOENT'); },
    wait: async () => { throw new Error('Must not wait'); },
    log: () => {}
  })).rejects.toThrow('spawn ENOENT');
  expect(attempts).toBe(1);
});
