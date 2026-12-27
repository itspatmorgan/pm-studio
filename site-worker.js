// What runs in front of the published site (`main` in wrangler.jsonc). It answers the addresses in `run_worker_first`
// (prototypes' published functions, videos and sound, and files streamed from the media bucket) and requests that match
// no file. Every other file is served without coming here.
import callFunction from './node_modules/.cache/studio-functions/dist/worker.js';
import videos from './src/modules/media/site/worker.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/__functions/')) return callFunction(request, env);
    const response = await videos.fetch(request, env);
    if (response.status !== 404 || !['GET', 'HEAD'].includes(request.method)) return response;
    // No such file. An address in the app gets the app, which finds its own page. A file must stay missing: a browser
    // that asked for one while a deploy was going out would otherwise keep the app's page as that file for a year
    // (public/_headers), and open to a blank page every time.
    if (/^\/(assets|covers|hosted)\//.test(pathname))
      return new Response('Not found.', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    return env.ASSETS.fetch(new Request(new URL('/', request.url), { method: request.method }));
  },
};
