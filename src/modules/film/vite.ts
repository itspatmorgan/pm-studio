// Gives a prototype's Films page its films from the cutting room, where they're made, and tells it when a script or a post changes.
import fs from 'node:fs';
import type { ServerResponse } from 'node:http';
import path from 'node:path';
import type { Plugin } from 'vite';
import { FILMS_CHANGED, FILMS_ROUTE } from './films.ts';
import { renderAt } from './node/films.ts';

/** What a set's posts are written in. */
const POST = /\/_film\/.+\/(words\.md|posted-by\.json)$/;

/** Sends a file, or the part of it a player asks for. */
function send(file: string, range: string | undefined, response: ServerResponse) {
  const { size } = fs.statSync(file);
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? [];
  const start = from ? Number(from) : to ? Math.max(0, size - Number(to)) : 0;
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) return void response.writeHead(416, { 'content-range': `bytes */${size}` }).end();
  response.writeHead(range ? 206 : 200, {
    'content-type': file.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg',
    'accept-ranges': 'bytes',
    'content-length': end - start + 1,
    ...(range ? { 'content-range': `bytes ${start}-${end}/${size}` } : {}),
  });
  const read = fs.createReadStream(file, { start, end }).on('error', () => response.destroy());
  response.on('close', () => read.destroy());
  read.pipe(response);
}

export default function film(): Plugin {
  const root = process.cwd();
  return {
    name: 'studio-film',
    apply: 'serve',
    // A post's words are read by the Films page and nothing else. Left alone, Tailwind, which looks for class names in every
    // text file, would reload the page under whoever is typing them.
    hotUpdate: {
      order: 'pre',
      handler: ({ file }) => (POST.test(file) ? [] : undefined),
    },
    configureServer(server) {
      server.middlewares.use(`${server.config.base}${FILMS_ROUTE}`, async (request, response) => {
        const say = (status: number) => response.writeHead(status).end();
        // Only the studio's own pages: these films aren't out yet.
        if (request.headers['sec-fetch-site'] !== 'same-origin') return say(403);
        if (request.method !== 'GET') return say(405);
        try {
          const file = await renderAt(root, (request.url ?? '').split('?')[0]!);
          if (file) send(file, request.headers.range, response);
          else say(404);
        } catch (error) {
          server.config.logger.error(`film: ${(error as Error).message}`);
          if (response.headersSent) response.destroy();
          else say(500);
        }
      });
      server.watcher.on('all', (_, file) => {
        if (file.split(path.sep).includes('_film')) server.ws.send({ type: 'custom', event: FILMS_CHANGED });
      });
    },
  };
}
