// Captured covers in the dev server and the build (src/platform/node/lib/cover-pictures.ts).
//
// pnpm dev serves the pictures kept here at <base>covers/, and takes a cover's picture again a few seconds after the
// files it's drawn from change, saving it with the modules that keep pictures for everyone (ModuleBuild.covers). Only
// covers that change while it runs are taken: `pnpm studio covers` takes the rest. A picture written by that command
// reaches the app the same way, through a fresh manifest.
//
// pnpm build copies the pictures the manifest names (its `covers`) into dist/covers/, so the published site never
// draws a card's page unless it has no picture.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COVERS_PATH, COVER_PICTURE, COVER_THEMES, coverPictureName } from '../../core/cover.ts';
import { COVERS_DIR, captureCovers, fetchCovers, missingPictures, saveCovers } from '../lib/cover-pictures.ts';
import { buildManifest } from './build-manifest.js';
import { publishManifest } from './vite-manifest-watch-plugin.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const SRC = path.join(ROOT, 'src');
const PLATFORM = path.join(SRC, 'platform');
// What a cover is drawn from: content and systems anywhere in src/, and of the platform, only its systems and styles.
const drawnFrom = file =>
  file.startsWith(SRC + path.sep) &&
  (!file.startsWith(PLATFORM + path.sep) ||
    file.startsWith(path.join(PLATFORM, 'systems') + path.sep) ||
    file === path.join(PLATFORM, 'app', 'styles.css'));
// How long files must stay still before a cover is taken again: an agent writes a view in a burst of saves.
const QUIET_MS = 4000;
// Few at once, so it stays out of the way of the work it follows.
const PAGES_AT_ONCE = 2;
// More than this at once is a change to something they all share, such as a theme, often one of many while someone tunes
// it: those wait for `pnpm studio covers`, or for the deploy, rather than taking every picture on every save.
const MOST = 24;

export default function covers() {
  let outDir = '';
  return {
    name: 'studio-covers',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      const base = server.config.base.replace(/\/?$/, '/');
      server.middlewares.use(`${base}${COVERS_PATH}/`, (req, res, next) => {
        const name = decodeURIComponent((req.url ?? '').split('?')[0].replace(/^\//, ''));
        const file = path.join(COVERS_DIR, name);
        if (!COVER_PICTURE.test(name) || !fs.existsSync(file)) return next();
        res.setHeader('content-type', 'image/webp');
        // A key names one picture of one drawing for good.
        res.setHeader('cache-control', 'public, max-age=31536000, immutable');
        fs.createReadStream(file).pipe(res);
      });

      const logger = server.config.logger;
      const out = { log: message => logger.info(message), warn: message => logger.warn(message) };
      // Keys already handled: the ones the manifest had when the server started, and each one taken (or tried) since, so
      // a cover is taken once per change and one whose page fails isn't tried again until it changes.
      const startup = buildManifest({ write: false, quiet: true }).coverRequests;
      const handled = new Set(startup.map(r => r.key));
      let lastKeys = startup.map(r => r.key).join();
      let browserless = false;
      let timer = null;
      let running = false;
      let again = false;
      const refresh = () => publishManifest(server, buildManifest({ quiet: true }).manifest);
      const cycle = async () => {
        if (running) return void (again = true);
        running = true;
        try {
          const seen = handled;
          const { coverRequests } = buildManifest({ quiet: true });
          // A key that changed to one with a picture already (an edit undone) needs only a fresh manifest.
          const keys = coverRequests.map(r => r.key).join();
          const moved = keys !== lastKeys;
          lastKeys = keys;
          const changed = coverRequests.filter(r => !seen.has(r.key) && missingPictures([r]).length);
          if (!changed.length) {
            if (moved) refresh();
            return;
          }
          for (const r of changed) seen.add(r.key);
          // Someone may have taken it already (the same change on another machine, or a revert).
          await fetchCovers(changed, out);
          let take = changed.filter(r => missingPictures([r]).length);
          if (take.length > MOST) {
            out.log(
              `[covers] ${take.length} pictures are out of date, so their cards draw their pages. pnpm studio covers takes them.`,
            );
            take = [];
          }
          const url = server.resolvedUrls?.local[0];
          if (take.length && url && !browserless) {
            try {
              const written = await captureCovers(url, take, out, { atOnce: PAGES_AT_ONCE });
              if (written.length) out.log(`[covers] took ${take.map(r => r.label).join(', ')}`);
              await saveCovers(written, out);
            } catch (error) {
              // Without a browser, nothing more is tried until the server restarts.
              if (error.message.startsWith('No browser')) browserless = true;
              out.warn(`[covers] ${error.message} Cards draw their pages until then.`);
            }
          }
          refresh();
        } catch (error) {
          out.warn(`[covers] ${error.message}`);
        } finally {
          running = false;
          if (again) {
            again = false;
            schedule();
          }
        }
      };
      const schedule = () => {
        clearTimeout(timer);
        timer = setTimeout(() => void cycle(), QUIET_MS).unref();
      };
      for (const kind of ['add', 'change', 'unlink']) server.watcher.on(kind, file => drawnFrom(file) && schedule());

      // Pictures written by `pnpm studio covers` (or fetched by another process): show them.
      fs.mkdirSync(COVERS_DIR, { recursive: true });
      let shown = null;
      const watcher = fs.watch(COVERS_DIR, (_, name) => {
        if (running || !name || !COVER_PICTURE.test(name)) return;
        clearTimeout(shown);
        shown = setTimeout(refresh, 500).unref();
      });
      // Neither keeps the process alive: a server started in middleware mode (tests) has no httpServer to say it closed.
      watcher.unref();
      server.httpServer?.on('close', () => watcher.close());
    },
    closeBundle() {
      const manifest = path.join(outDir, 'prototypes', 'manifest.json');
      if (!outDir || !fs.existsSync(manifest)) return;
      const keys = Object.values(JSON.parse(fs.readFileSync(manifest, 'utf8')).covers ?? {});
      if (!keys.length) return;
      const dir = path.join(outDir, COVERS_PATH);
      fs.mkdirSync(dir, { recursive: true });
      for (const key of keys)
        for (const theme of COVER_THEMES) {
          const name = coverPictureName(key, theme);
          fs.copyFileSync(path.join(COVERS_DIR, name), path.join(dir, name));
        }
    },
  };
}
