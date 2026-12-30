import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { readConfig } from './node/config.ts';
import { draftsOf } from './node/drafts.ts';
import { publishedAddress } from './node/links.ts';
import {
  ensureIgnored,
  FOLDER,
  forget,
  hostedFolderOf,
  hostedFolders,
  isElsewhere,
  keepHere,
  MANIFEST,
  push,
  readManifest,
} from './node/media.ts';

// While the dev server runs, a file saved into a hosted-media/ folder is uploaded and recorded in its manifest. The build
// copies hosted files into dist/ like any other file (build.ts pulled them first), except what the gateway plays
// (node/links.ts), and leaves out the manifests and .gitignore files beside them.
const ELSEWHERE = '\0media-elsewhere:';

function entryOf(file: string) {
  const folder = hostedFolderOf(file);
  return folder ? readManifest(folder).files[path.relative(folder, file).split(path.sep).join('/')] : undefined;
}

export default function media(): Plugin[] {
  const root = process.cwd();
  let outDir = '';
  return [
    {
      // A file that stays on the computer that made it (node/drafts.ts) has no address anywhere else, or in a published site.
      name: 'studio-media-elsewhere',
      enforce: 'pre',
      resolveId(source, importer) {
        if (!importer || !source.startsWith('.') || !source.includes(`${FOLDER}/`)) return null;
        const file = path.resolve(path.dirname(importer.split('?')[0]!), source.split('?')[0]!);
        return isElsewhere(file) ? `${ELSEWHERE}${file}` : null;
      },
      load: id => (id.startsWith(ELSEWHERE) ? "export default ''" : null),
    },
    {
      name: 'studio-media-links',
      apply: 'build',
      enforce: 'pre',
      async load(id) {
        const [file, query] = id.split('?') as [string, string?];
        if (query && query !== 'url') return null;
        if (entryOf(file!)?.local) return "export default ''";
        const gateway = readConfig(root)?.gateway;
        const address = gateway && (await publishedAddress(gateway, file));
        return address ? `export default ${JSON.stringify(address)}` : null;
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
            if (entry.name === FOLDER)
              for (const name of [MANIFEST, '.gitignore']) fs.rmSync(path.join(full, name), { force: true });
            else walk(full);
          }
        };
        if (outDir) walk(outDir);
      },
      configureServer(server) {
        const { info, warn } = server.config.logger;
        const log = (message: string) => info(message);
        // Tells the app that what's uploaded changed, so its marks (app.tsx) ask again.
        const tell = () => server.ws.send({ type: 'custom', event: 'media:changed' });
        const pending = new Map<string, ReturnType<typeof setTimeout>>();
        let told = false;
        // Read at each upload, so running setup beside the dev server needs no restart.
        const upload = async (file: string) => {
          const gateway = readConfig(root)?.gateway;
          if (gateway) return void (await push(root, { gateway, log, drafts: draftsOf(root) }, [file]));
          if (told) return;
          told = true;
          warn(
            `media: ${path.relative(root, file)} is only on this computer. Set Media up to share it: run \`pnpm media setup\`, or ask your agent to.`,
          );
        };
        server.watcher.on('addDir', dir => {
          if (path.basename(dir) === FOLDER) ensureIgnored(dir);
        });
        // Uploads run one at a time, so dropping many files in at once doesn't send them all together.
        let queue: Promise<unknown> = Promise.resolve();
        // A new version, a pick or a rejection can change which files are current. One that no longer is leaves the cloud, and
        // one that is again goes back. What was already a draft when the server started stays as it is (`pnpm media drafts`).
        let drafts = draftsOf(root);
        const uses = (file: string) => {
          if (!file.endsWith('.tsx')) return false;
          try {
            return fs.readFileSync(file, 'utf8').includes(`${FOLDER}/`);
          } catch {
            // Gone again since it changed, as a temporary file is.
            return false;
          }
        };
        const settle = async () => {
          const gateway = readConfig(root)?.gateway;
          if (!gateway) return;
          const now = draftsOf(root);
          const { leaving } = await keepHere(
            root,
            [...now].filter(file => !drafts.has(file)),
            true,
          );
          for (const { file } of leaving) log(`media: ${file} is an earlier version's now, so it's kept only here`);
          const back = hostedFolders(root).flatMap(folder =>
            Object.entries(readManifest(folder).files)
              .filter(([name, entry]) => entry.local && !now.has(path.join(folder, name)))
              .map(([name]) => path.join(folder, name)),
          );
          if (back.length) await push(root, { gateway, log, drafts: now }, back);
          drafts = now;
          if (leaving.length || back.length) tell();
        };
        const changed = (file: string) => {
          if (uses(file)) {
            clearTimeout(pending.get('drafts'));
            pending.set(
              'drafts',
              setTimeout(() => {
                pending.delete('drafts');
                queue = queue.then(settle).catch(e => warn(`media: ${(e as Error).message}`));
              }, 1500),
            );
            return;
          }
          if (!hostedFolderOf(file) || path.basename(file).startsWith('.')) return;
          clearTimeout(pending.get(file));
          // Wait for the file to stop changing (a recording still being written, a copy in progress).
          pending.set(
            file,
            setTimeout(() => {
              pending.delete(file);
              queue = queue
                .then(() => upload(file))
                .then(tell)
                .catch(e => warn(`media: ${(e as Error).message}`));
            }, 1500),
          );
        };
        server.watcher.on('add', changed);
        server.watcher.on('change', changed);
        server.watcher.on('unlink', file => {
          try {
            if (!hostedFolderOf(file) || !forget(file, () => draftsOf(root))) return;
            log(`media: ${path.relative(root, file)} removed from its manifest`);
            tell();
          } catch (e) {
            warn(`media: ${(e as Error).message}`);
          }
        });
      },
    },
  ];
}
