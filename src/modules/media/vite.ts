import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { ensureIgnored, entryOf, FOLDER, forget, hostedFolderOf, MANIFEST, push, readConfig, servedFromShelf } from './node/media.ts';

// While the dev server runs, a file saved into a hosted-media/ folder is uploaded and recorded in its manifest. The build
// copies hosted files into dist/ like any other file (build.ts pulled them first), so the published site never asks the
// gateway, and leaves out the manifests and .gitignore files beside them.
export default function media(): Plugin[] {
  const root = process.cwd();
  const { gateway } = readConfig();
  let outDir = '';
  let building = false;
  return [
    {
      // A file released with --serve is imported as usual, and the import is its public address. While the dev server runs, a
      // copy that is here is used instead, so a new version can be heard before it's released.
      name: 'studio-media-shelf',
      enforce: 'pre',
      configResolved(config) {
        building = config.command === 'build';
      },
      // The file may not be here to be found, so its manifest answers for it.
      resolveId(source, importer) {
        if (!importer || !source.startsWith('.') || !source.includes(`/${FOLDER}/`)) return null;
        const file = path.resolve(path.dirname(importer.split('?')[0]), source);
        return servedFromShelf(entryOf(file)) && (building || !fs.existsSync(file)) ? `\0shelf:${file}` : null;
      },
      load(id) {
        if (!id.startsWith('\0shelf:')) return null;
        const entry = entryOf(id.slice('\0shelf:'.length));
        return servedFromShelf(entry) ? `export default ${JSON.stringify(entry.released)}` : null;
      },
    },
    {
      name: 'studio-media',
      configResolved(config) {
        outDir = path.resolve(config.root, config.build.outDir);
      },
      // A published site gets the files, not the bookkeeping beside them in public/.
      closeBundle() {
        const walk = (dir: string) => {
          if (!fs.existsSync(dir)) return;
          for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            const full = path.join(dir, entry.name);
            if (entry.name === FOLDER) for (const name of [MANIFEST, '.gitignore']) fs.rmSync(path.join(full, name), { force: true });
            else walk(full);
          }
        };
        if (outDir) walk(outDir);
      },
      configureServer(server) {
        const log = (message: string) => server.config.logger.info(message);
        // Tells the app a manifest changed, so its cloud marks (app.tsx) ask again.
        const changedManifest = () => server.ws.send({ type: 'custom', event: 'media:changed' });
        const pending = new Map<string, ReturnType<typeof setTimeout>>();
        server.watcher.on('addDir', dir => {
          if (path.basename(dir) === FOLDER) ensureIgnored(dir);
        });
        // Uploads run one at a time, so dropping many files in at once doesn't send them all together.
        let queue: Promise<unknown> = Promise.resolve();
        const changed = (file: string) => {
          if (!gateway || !hostedFolderOf(file) || path.basename(file).startsWith('.')) return;
          clearTimeout(pending.get(file));
          // Wait for the file to stop changing (a recording still being written, a copy in progress).
          pending.set(
            file,
            setTimeout(() => {
              pending.delete(file);
              queue = queue
                .then(() => push(root, { gateway, log }, [file]))
                .then(changedManifest)
                .catch(e => server.config.logger.warn(`media: ${(e as Error).message}`));
            }, 1500),
          );
        };
        server.watcher.on('add', changed);
        server.watcher.on('change', changed);
        server.watcher.on('unlink', file => {
          if (!forget(file)) return;
          log(`media: ${path.relative(root, file)} removed from its manifest`);
          changedManifest();
        });
      },
    },
  ];
}
