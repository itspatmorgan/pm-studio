// Cloudflare serves a site's files whole, whatever part was asked for. Safari won't play from a server that does, and no
// browser can move about in a song or a film it only has the start of. This answers with the part, for the few videos the
// site carries itself (UADS's own). Hosted ones play from the media gateway, which does the same.

/** One of the site's own files, or the part of a video or a song a player asks for. */
export async function fileOf(request, env) {
  const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
  if (!whole.ok || !/^(video|audio)\//.test(whole.headers.get('Content-Type') ?? '')) return whole;
  const headers = new Headers(whole.headers);
  headers.set('Accept-Ranges', 'bytes');
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec((request.method === 'GET' && request.headers.get('Range')) || '') ?? [];
  if (!from && !to) return new Response(whole.body, { status: whole.status, headers });
  // At most 25 MB, the largest file a site can have.
  const data = await whole.arrayBuffer();
  const size = data.byteLength;
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
