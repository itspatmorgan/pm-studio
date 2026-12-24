// In front of the published site's videos and sound, and its streamed files (`/hosted/`), only: run_worker_first in
// wrangler.jsonc. Every other request goes straight to the file and never runs it.
//
// Cloudflare serves a site's files whole, whatever part was asked for. Safari won't play from a server that does, and no
// browser can move about in a song or a film it only has the start of. This answers with the part.
//
// A streamed file (`pnpm media stream`) isn't among the site's own: it is read from the studio's private bucket (bound as
// HOSTED) as it plays. The build lists the ones its pages use in hosted.json, and nothing else in the bucket is answered for.
const TYPES = {
  aac: 'audio/aac', m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm',
  avif: 'image/avif', gif: 'image/gif', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const [, name] = /\/hosted\/([^/]+)$/.exec(url.pathname) ?? [];
    return name ? streamed(request, env, url, name) : own(request, env);
  },
};

/** A file of the site's own. */
async function own(request, env) {
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
  if (!whole.ok || !/^(video|audio)\//.test(whole.headers.get('Content-Type') ?? '')) return whole;
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = request.method === 'GET' && request.headers.get('Range');
  if (!range) return new Response(whole.body, { status: whole.status, headers });
  // At most 25 MB, the largest file a site can have.
  const data = await whole.arrayBuffer();
  const part = partOf(range, data.byteLength);
  if (!part) return new Response(data, { status: whole.status, headers });
  return answer(part, data.byteLength, headers, () => data.slice(part.start, part.end + 1));
}

/** A file kept in the bucket, if this version of the site uses it. */
async function streamed(request, env, url, name) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Use GET or HEAD.', { status: 405 });
  const list = await env.ASSETS.fetch(new Request(new URL('./hosted.json', new URL('..', url))));
  const sizes = list.ok && /json/.test(list.headers.get('Content-Type') ?? '') ? await list.json() : {};
  const [, sha256, type] = /^([0-9a-f]{64})\.([a-z0-9]+)$/.exec(name) ?? [];
  if (!sha256 || !Object.hasOwn(sizes, name)) return new Response('Not found.', { status: 404 });
  const size = sizes[name];
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Content-Type': TYPES[type] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    ETag: `"${sha256}"`,
    // Kept by the browser for a day: long enough to play again, short enough that a file taken down is gone.
    'Cache-Control': 'public, max-age=86400',
  });
  if (request.method === 'HEAD') {
    headers.set('Content-Length', String(size));
    return new Response(null, { headers });
  }
  const part = partOf(request.headers.get('Range') ?? '', size);
  const read = async range => (await env.HOSTED.get(`sha256/${sha256}`, range && { range }))?.body;
  if (part && part.start <= part.end) {
    const body = await read({ offset: part.start, length: part.end - part.start + 1 });
    return body ? answer(part, size, headers, () => body) : new Response('Not found.', { status: 404 });
  }
  if (part) return answer(part, size, headers);
  const body = await read();
  if (!body) return new Response('Not found.', { status: 404 });
  headers.set('Content-Length', String(size));
  return new Response(body, { headers });
}

/** The part a Range header asks for, or null when it asks for none that can be answered (the whole is sent). */
function partOf(range, size) {
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range) ?? [];
  if (!from && !to) return null;
  return { start: from ? Number(from) : Math.max(0, size - Number(to)), end: from && to ? Math.min(Number(to), size - 1) : size - 1 };
}

function answer({ start, end }, size, headers, body) {
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(body(), { status: 206, headers });
}
