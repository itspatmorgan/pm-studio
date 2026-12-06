import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { ensureIgnored, FOLDER, forget, hostedFolderOf, MANIFEST, pull, push, readConfig } from './node/media.ts';

// The dev server and the build pull hosted files missing here before anything imports them, so a fresh clone, a cloud
// agent or CI just works, and the build copies them into dist/ like any other file: the published site never asks the
// gateway. While the dev server runs, a file saved into a hosted-media/ folder is uploaded and recorded in its manifest.
export default function media(): Plugin[] {
  const root = process.cwd();
  const { gateway } = readConfig();
  let pulled = false;
  let outDir = '';
  return [
    {
      name: 'studio-media',
      configResolved(config) {
        outDir = path.resolve(config.root, config.build.outDir);
      },
      async buildStart() {
        if (pulled || !gateway) return;
        pulled = true;
        try {
          await pull(root, { gateway, log: message => this.info(message) });
        } catch (e) {
          this.warn(`${(e as Error).message} Hosted files missing here won't load until \`pnpm media pull\` works.`);
        }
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
        const pending = new Map<string, ReturnType<typeof setTimeout>>();
        server.watcher.on('addDir', dir => {
          if (path.basename(dir) === FOLDER) ensureIgnored(dir);
        });
        const changed = (file: string) => {
          if (!gateway || !hostedFolderOf(file) || path.basename(file).startsWith('.')) return;
          clearTimeout(pending.get(file));
          // Wait for the file to stop changing (a recording still being written, a copy in progress).
          pending.set(
            file,
            setTimeout(() => {
              pending.delete(file);
              push(root, { gateway, log }, [file]).catch(e => server.config.logger.warn(`media: ${(e as Error).message}`));
            }, 1500),
          );
        };
        server.watcher.on('add', changed);
        server.watcher.on('change', changed);
        server.watcher.on('unlink', file => {
          if (forget(file)) log(`media: ${path.relative(root, file)} removed from its manifest`);
        });
      },
    },
  ];
}
