// Workers Static Assets ignores Range. Safari needs partial MP4 responses.
// Only MP4 paths run this handler; pages and other assets are served directly.
export function parseRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  let end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size || (!match[1] && Number(match[2]) === 0)) return false;
  return { start, end };
}

export function sliceStream(body, start, end) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) { controller.close(); return; }
          const chunkStart = offset;
          offset += value.byteLength;
          if (offset > start) {
            controller.enqueue(value.subarray(Math.max(0, start - chunkStart), Math.min(value.byteLength, end + 1 - chunkStart)));
          }
          if (offset > end) {
            controller.close();
            await reader.cancel();
            return;
          }
          if (offset > start) return;
        }
      } catch (error) {
        controller.error(error);
        await reader.cancel(error);
      }
    },
    cancel(reason) { return reader.cancel(reason); }
  });
}

export default {
  async fetch(request, env, ctx) {
    const upstreamRequest = new Request(request);
    upstreamRequest.headers.delete('Range');
    upstreamRequest.headers.delete('If-Range');
    const response = await env.ASSETS.fetch(upstreamRequest);
    const headers = new Headers(response.headers);
    if (response.status !== 200) return response;
    headers.set('Accept-Ranges', 'bytes');
    const value = request.headers.get('Range');
    const validator = request.headers.get('If-Range');
    if (request.method !== 'GET' || !value || (validator && validator !== headers.get('ETag') && validator !== headers.get('Last-Modified'))) {
      return new Response(response.body, { status: response.status, headers });
    }
    // ASSETS.fetch() can omit Content-Length even though the edge adds it later.
    // These sizes are generated from the same files uploaded in this version.
    const size = env.MEDIA_SIZES[new URL(request.url).pathname];
    if (!Number.isSafeInteger(size) || size <= 0) return new Response(response.body, { headers });
    const range = parseRange(value, size);
    if (range === null) return new Response(response.body, { headers });
    if (range === false) {
      await response.body?.cancel();
      headers.set('Content-Range', `bytes */${size}`);
      headers.set('Content-Length', '0');
      return new Response(null, { status: 416, headers });
    }
    const length = range.end - range.start + 1;
    headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
    headers.set('Content-Length', String(length));
    const { readable, writable } = new FixedLengthStream(length);
    ctx.waitUntil(sliceStream(response.body, range.start, range.end).pipeTo(writable));
    return new Response(readable, { status: 206, headers });
  }
};
