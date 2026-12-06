import path from 'node:path';
import type { Plugin } from 'vite';
import { forget, hostedFolderOf, pull, push } from './node/media.ts';

// The dev server and the build pull hosted files missing here before anything imports them, so a fresh clone, a cloud
// agent or CI just works, and the build copies them into dist/ like any other file: the published site never asks the
// gateway. While the dev server runs, a file saved into a hosted-media/ folder is uploaded and recorded in its manifest.
export default function media(): Plugin[] {
  const root = process.cwd();
  let pulled = false;
  return [
    {
      name: 'studio-media',
      async buildStart() {
        if (pulled) return;
        pulled = true;
        try {
          await pull(root, message => this.info(message));
        } catch (e) {
          this.warn(`${(e as Error).message} Hosted files missing here won't load until \`pnpm media pull\` works.`);
        }
      },
      configureServer(server) {
        const pending = new Map<string, ReturnType<typeof setTimeout>>();
        const changed = (file: string) => {
          if (!hostedFolderOf(file) || path.basename(file).startsWith('.')) return;
          clearTimeout(pending.get(file));
          // Wait for the file to stop changing (a recording still being written, a copy in progress).
          pending.set(
            file,
            setTimeout(() => {
              pending.delete(file);
              push(root, message => server.config.logger.info(message), [file]).catch(e =>
                server.config.logger.warn(`media: ${(e as Error).message}`),
              );
            }, 1500),
          );
        };
        server.watcher.on('add', changed);
        server.watcher.on('change', changed);
        server.watcher.on('unlink', file => {
          if (forget(file)) server.config.logger.info(`media: ${path.relative(root, file)} removed from its manifest`);
        });
      },
    },
  ];
}
