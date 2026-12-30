import path from 'node:path';
import type { Plugin } from 'vite';
import { answerLive, liveEdit } from './node/live.ts';

// Plays an edit live in a local studio (FilmPage.tsx), at <base>__film/ and then the edit's own folder. The published site has no
// footage, so there's nothing for it there.
export default function film(): Plugin[] {
  return [
    {
      name: 'studio-film-live',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(`${server.config.base}__film`, (request, response, next) => {
          // Only the studio's own pages, since this reads files.
          const from = request.headers['sec-fetch-site'];
          if (from && from !== 'same-origin' && from !== 'none') return void response.writeHead(403).end();
          const edit = liveEdit(decodeURIComponent((request.url ?? '').split('?')[0]!));
          if (!edit) return next();
          if (edit.rest !== 'changes') return void answerLive(edit, request, response).catch(next);
          // What's above the shape too: pictures an edit shows are kept there.
          const own = path.dirname(edit.folder) + path.sep;
          const tell = (_: string, file: string) => void (file.startsWith(own) && response.write('data: changed\n\n'));
          response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
          response.write(': open\n\n');
          server.watcher.on('all', tell);
          response.on('close', () => server.watcher.off('all', tell));
        });
      },
    },
  ];
}
