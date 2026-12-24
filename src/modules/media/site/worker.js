// In front of the published site's videos and sound only (run_worker_first in wrangler.jsonc). Cloudflare serves a site's files whole,
// whatever part was asked for, and Safari won't play either from a server that does, and
// no browser can move about in one it only has the start of. This answers with the part. Every
// other request goes straight to the file and never runs it.
export default {
  async fetch(request, env) {
    const whole = await env.ASSETS.fetch(new Request(request.url, { method: request.method }));
    if (!whole.ok || !/^(video|audio)\//.test(whole.headers.get('Content-Type') ?? '')) return whole;
    const headers = new Headers(whole.headers);
    headers.set('Accept-Ranges', 'bytes');
    const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '') ?? [];
    if (request.method !== 'GET' || !(from || to)) return new Response(whole.body, { status: whole.status, headers });

    // At most 25 MB, the largest file a site can have.
    const data = await whole.arrayBuffer();
    const size = data.byteLength;
    const start = from ? Number(from) : Math.max(0, size - Number(to));
    const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(data.slice(start, end + 1), { status: 206, headers });
  },
};
