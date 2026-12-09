import { test, expect } from '@playwright/test';
import { parseRange, sliceStream } from '../cloudflare/media.mjs';

test('video ranges support Safari probes, seeking, suffixes, and invalid requests', () => {
  expect(parseRange('bytes=0-1', 100)).toEqual({ start: 0, end: 1 });
  expect(parseRange('bytes=25-', 100)).toEqual({ start: 25, end: 99 });
  expect(parseRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
  expect(parseRange('bytes=-200', 100)).toEqual({ start: 0, end: 99 });
  expect(parseRange('bytes=95-200', 100)).toEqual({ start: 95, end: 99 });
  for (const value of ['bytes=100-', 'bytes=9-4', 'bytes=-0']) expect(parseRange(value, 100)).toBe(false);
  for (const value of ['bytes=-', 'bytes=0-1,5-6', 'items=0-1']) expect(parseRange(value, 100)).toBe(null);
});

test('video range streaming returns exact bytes across chunks and cancels the unused body', async () => {
  let cancelled = false;
  let next = 0;
  const body = new ReadableStream({
    pull(controller) {
      controller.enqueue(Uint8Array.from([next++, next++, next++]));
    },
    cancel() { cancelled = true; }
  });
  const result = new Uint8Array(await new Response(sliceStream(body, 2, 7)).arrayBuffer());
  expect([...result]).toEqual([2, 3, 4, 5, 6, 7]);
  expect(cancelled).toBe(true);
});
