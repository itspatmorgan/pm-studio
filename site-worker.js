// What runs in front of the published site (`main` in wrangler.jsonc), for the addresses in `run_worker_first` only:
// prototypes' published functions, videos and sound, and files streamed from the media bucket. Everything else is served as a file and never gets here.
import callFunction from './node_modules/.cache/studio-functions/dist/worker.js';
import videos from './src/modules/media/site/worker.js';

export default {
  fetch: (request, env) =>
    new URL(request.url).pathname.startsWith('/__functions/') ? callFunction(request, env) : videos.fetch(request, env),
};
