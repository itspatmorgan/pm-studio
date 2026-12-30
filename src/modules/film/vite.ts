import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { answerLive, arrivals, liveEdit } from './node/live.ts';

// Plays an edit live in a local studio (VideoPage.tsx), at <base>__film/ and then the edit's own folder. The published site has no
// footage, so there's nothing for it there.
export default function video(): Plugin[] {
  return [
    {
      // A video for the published site (loader.ts): its file, with its finished version and still. Asked for by the video's own file, so an
      // archived video's stay out with it.
      name: 'studio-film-finished',
      apply: 'build',
      load(id) {
        const [file, query] = id.split('?') as [string, string?];
        if (query !== 'film') return null;
        const prototype = /^.*\/prototypes\/[^/]+\/[^/]+/.exec(file.split(path.sep).join('/'))?.[0];
        const finished = (kind: string) => path.posix.join(prototype ?? '', 'hosted-media/videos', `${path.basename(file, '.otio')}.${kind}`);
        const imports = Object.entries({ src: finished('mp4'), still: finished('jpg') }).filter(([, at]) => prototype && fs.existsSync(at));
        return [
          ...imports.map(([name, at]) => `import ${name} from ${JSON.stringify(`${at}?url`)};`),
          `export default { source: ${JSON.stringify(fs.readFileSync(file, 'utf8'))}, ${imports.map(([name]) => name).join(', ')} };`,
        ].join('\n');
      },
    },
    {
      name: 'studio-film-live',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(`${server.config.base}__film`, (request, response, next) => {
          // Only the studio's own pages, since this reads files.
          const from = request.headers['sec-fetch-site'];
          if (from && from !== 'same-origin' && from !== 'none') return void response.writeHead(403).end();
          const edit = liveEdit(decodeURIComponent((request.url ?? '').split('?')[0]!));
          // One that hasn't been made yet.
          if (!edit) return /\/_film\//.test(request.url ?? '') ? void response.writeHead(404).end() : next();
          if (edit.rest !== 'changes') return void answerLive(edit, request, response).catch(next);
          // What's above the shape too: pictures an edit shows are kept there.
          const own = path.dirname(edit.folder) + path.sep;
          const tell = (_: string, file: string) => void (file.startsWith(own) && response.write('data: changed\n\n'));
          response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
          response.write(': open\n\n');
          const arrived = (dir: string) => void (dir === edit.dir && response.write('data: changed\n\n'));
          server.watcher.on('all', tell);
          arrivals.on('footage', arrived);
          response.on('close', () => {
            server.watcher.off('all', tell);
            arrivals.off('footage', arrived);
          });
        });
      },
    },
  ];
}
