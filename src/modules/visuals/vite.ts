import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { isClipAddress, type FeaturedItem } from './featured.ts';
import { localPath, savedFilm } from './node/films.ts';
import { STORY, STORYBOARD, writeStory } from './node/story.ts';
import { projectIds, projectOf, projectPath } from './node/projects.ts';
import { EXPORTS_FILE } from './saved.ts';
import type { VisualProject } from './visuals.ts';

const ROOT = path.resolve('.');
const MIME: Record<string, string> = { mp4: 'video/mp4', jpg: 'image/jpeg', json: 'application/json' };

// Two things of a project's are files a page asks for by address, and the published site gets only those the manifest
// publishes, at the same address as in development:
// - Featured clips, in their visual's project, which the dev server already serves at the site's root.
// - Films, at /films/<film>/<file>. Here that's the cut on this computer (films/<film>/renders/), or the saved one when
//   there's none. The published site gets the ones saved to the cloud.
export default function visuals(): Plugin[] {
  let outDir = '';
  let srcDir = '';
  return [
    {
      // A storyboard saved writes its story again, so the canvas and the document never tell two versions of it (node/story.ts).
      name: 'studio-visuals-story',
      apply: 'serve',
      configureServer(server) {
        server.watcher.on('change', file => {
          // Only a project that has a story: any prototype may have a canvas by this name.
          if (path.basename(file) !== STORYBOARD || !projectOf(ROOT, file) || !fs.existsSync(path.join(path.dirname(file), STORY))) return;
          try {
            writeStory(path.dirname(file));
          } catch (error) {
            server.config.logger.warn(`Visuals: couldn’t write the story of ${path.basename(path.dirname(file))}. ${(error as Error).message}`);
          }
        });
      },
    },
    {
      name: 'studio-visuals-films',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use(`${server.config.base.replace(/\/?$/, '/')}films/`, (req, res, next) => {
          const address = `/films${(req.url ?? '').split('?')[0]}`;
          const own = localPath(address);
          if (!own) return next();
          const file = fs.existsSync(own) ? own : savedFilm(ROOT, address);
          res.setHeader('Cache-Control', 'no-cache');
          if (!file) return void ((res.statusCode = 404), res.end());
          const { size } = fs.statSync(file);
          res.setHeader('Content-Type', MIME[path.extname(file).slice(1)] ?? 'application/octet-stream');
          res.setHeader('Accept-Ranges', 'bytes');
          // A player asks for the part it's about to show; without this it can't move to another moment.
          const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '') ?? [];
          let [start, end] = [0, size - 1];
          if (from || to) {
            start = from ? Number(from) : Math.max(0, size - Number(to));
            end = from && to ? Math.min(Number(to), end) : end;
            if (start > end) return void ((res.statusCode = 416), res.setHeader('Content-Range', `bytes */${size}`), res.end());
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
          }
          res.setHeader('Content-Length', end - start + 1);
          if (req.method === 'HEAD') return void res.end();
          const stream = fs.createReadStream(file, { start, end });
          stream.on('error', () => res.destroy());
          res.on('close', () => stream.destroy());
          stream.pipe(res);
        });
        // A film made again marks its saved copy as changed since, which the manifest says. Watched apart from Vite, which
        // would reload pages, perhaps one being filmed. The manifest is rebuilt as if a project's record had changed.
        const films = path.resolve('films');
        if (!fs.existsSync(films)) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const watcher = fs.watch(films, { recursive: true, persistent: false }, (_, name) => {
          if (!name || !/^[\w-]+[\\/]renders[\\/][\w-]+\.(mp4|json)$/.test(name)) return;
          clearTimeout(timer);
          timer = setTimeout(() => {
            const record = projectIds(ROOT).map(project => path.join(projectPath(ROOT, project), EXPORTS_FILE)).find(file => fs.existsSync(file));
            if (record) server.watcher.emit('change', record);
          }, 1000);
        });
        // Closed with the server, which may have no HTTP server of its own (a test's).
        const close = server.close.bind(server);
        server.close = () => (clearTimeout(timer), watcher.close(), close());
      },
    },
    {
      name: 'studio-visuals-published',
      apply: 'build',
      configResolved(config) {
        outDir = path.resolve(config.root, config.build.outDir);
        srcDir = path.resolve(config.root);
      },
      closeBundle() {
        const manifest = path.join(outDir, 'prototypes', 'manifest.json');
        if (!fs.existsSync(manifest)) return;
        const { contributions } = JSON.parse(fs.readFileSync(manifest, 'utf8')) as {
          contributions?: { visuals?: { featured?: FeaturedItem[]; projects?: VisualProject[] } };
        };
        const publish = (from: string, address: string) => {
          const to = path.join(outDir, address);
          fs.mkdirSync(path.dirname(to), { recursive: true });
          fs.copyFileSync(from, to);
        };
        for (const { clip } of contributions?.visuals?.featured ?? [])
          for (const address of clip ? [clip.video, clip.poster] : []) {
            // The build's own check refuses a clip outside its project; this keeps the copy inside a project regardless.
            if (!isClipAddress(address)) throw new Error(`Visuals: won't publish ${address}, which isn't a clip address.`);
            const from = path.join(srcDir, address);
            if (!fs.existsSync(from)) throw new Error(`Visuals: ${path.relative(process.cwd(), from)} is missing.`);
            publish(from, address);
          }
        // A film whose version is gone isn't published. Saved twice, the newer one is the film.
        const films = (contributions?.visuals?.projects ?? []).flatMap(project => project.saved).filter(entry => entry.film && entry.visual);
        for (const { film, path: file } of films.sort((a, b) => a.saved.localeCompare(b.saved)))
          if (fs.existsSync(path.resolve(file))) publish(path.resolve(file), film!);
          else this.warn(`${file} isn’t on this computer, so its page will say it isn’t there. Run pnpm media pull.`);
      },
    },
  ];
}
