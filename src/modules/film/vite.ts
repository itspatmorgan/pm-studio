import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const TYPES: Record<string, string> = { mp4: 'video/mp4', jpg: 'image/jpeg', json: 'application/json' };

// While the dev server runs, /films/<film>/<file> is a file in films/<film>/renders/, so a page here can show a film that's
// still being made without a copy of it. Only this computer has it: nothing is added to the build, and the published site
// answers with nothing to play.
export default function film(): Plugin[] {
  const films = path.resolve('films');
  return [
    {
      name: 'studio-film-renders',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const [, film, name, type] = /^\/films\/([\w-]+)\/([\w-]+\.(mp4|jpg|json))$/.exec((req.url ?? '').split('?')[0]) ?? [];
          if (!film) return next();
          const file = path.join(films, film, 'renders', name);
          const stat = fs.statSync(file, { throwIfNoEntry: false });
          res.setHeader('Cache-Control', 'no-cache');
          if (!stat) return void ((res.statusCode = 404), res.end());
          res.setHeader('Content-Type', TYPES[type]);
          res.setHeader('Accept-Ranges', 'bytes');
          // A player asks for the part it's about to show; without this it can't move to another moment.
          const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '') ?? [];
          let [start, end] = [0, stat.size - 1];
          if (from || to) {
            start = from ? Number(from) : Math.max(0, stat.size - Number(to));
            end = from && to ? Math.min(Number(to), end) : end;
            if (start > end) return void ((res.statusCode = 416), res.setHeader('Content-Range', `bytes */${stat.size}`), res.end());
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
          }
          res.setHeader('Content-Length', end - start + 1);
          if (req.method === 'HEAD') return void res.end();
          const stream = fs.createReadStream(file, { start, end });
          stream.on('error', () => res.destroy());
          res.on('close', () => stream.destroy());
          stream.pipe(res);
        });
      },
    },
  ];
}
