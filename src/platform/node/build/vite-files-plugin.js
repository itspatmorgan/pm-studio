// The file layer behind the prototype navigation's file tree, during `pnpm dev` only.
// (The deployed site is static, so this doesn't exist there.)
//
// It serves the platform's own routes (files/routes.ts) and the modules' (a module's server.ts) at /__studio, for the
// app's own page alone, and keeps the app in step with the disk: when anything under src/prototypes/ is added or removed,
// it sends "studio:files" with the prototypes that changed, so an open file tree refreshes itself.
//
// The pieces are in src/platform/node/build/files/: routes.ts (what the app can ask for), paths.js (where files are, and
// reading them), policy.js (who may change what), ops.js (the changes), and http.js (reading and answering requests).
import fs from 'node:fs';
import path from 'node:path';
import { RouteError } from '../../core/modules/routes.ts';
import { studioRole } from '../../core/permissions.ts';
import { SYSTEM_CONTENT_KEY, SYSTEMS_KEY, contentId, SYSTEM_CONTENT_SECTIONS } from '../../core/roots.ts';
import { SYSTEM_SOURCES } from '../../modules/systems/node/systems.js';
import { resolveContributor } from '../cli/resolve-contributor.js';
import { knowledgeOwners } from '../lib/agent-skills.js';
import { CONTRIBUTORS_DIR, loadContributors } from '../lib/contributors.js';
import { fileTypeOf, systemContentTypeOf } from '../lib/file-types.js';
import { callRoute } from '../lib/module-routes.ts';
import { ENABLED_MODULES, SERVER_FILES } from '../lib/modules.js';
import { readPersistedStudioConfig } from '../lib/persisted-studio-config.js';
import { canonicalDirectory } from '../lib/safe-paths.js';
import { readBytes, readJson, sameOrigin, send } from './files/http.js';
import { moveUpdates } from './files/move-updates.js';
import { BATCH_MS, PROTOS, ROOT, SYSTEM_CONTENT, systemOf } from './files/paths.js';
import { owns } from './files/policy.js';
import { FILE_ROUTES, answer } from './files/routes.ts';
import { watchMoves } from './files/watch-moves.js';
import { publishManifest } from './vite-manifest-watch-plugin.js';
import { configurationRestartPending } from './vite-settings-plugin.js';

export default function filesPlugin() {
  let moves;
  const movedUpdates = moveUpdates();
  return {
    name: 'studio-files',
    apply: 'serve',
    // When a prototype file is moved, created, or deleted, Vite would try to hot-reload it
    // (at its old path, or at a path the page loaded before), fail, and reload the page. The
    // manifest and the item lists (<module folder>/loader.ts) already handle these, so drop Vite's copy of
    // the file itself and let its importers, like those lists, update as usual. Edits to a
    // file are left to Vite's normal hot reload.
    hotUpdate: {
      order: 'post',
      handler({ type, file, modules, server, timestamp }) {
        // A system transaction publishes its complete declarations through one server restart.
        // Never expose its partially written scaffold or regenerated routing through HMR.
        if (configurationRestartPending(server) || fs.existsSync(path.join(ROOT, '.studio-system-operation')))
          return [];
        if (type !== 'update') moves?.flush();
        if (movedUpdates.includes(file)) {
          // Retained React/Markdown boundaries can refresh their references in place.
          if (type === 'update' && !movedUpdates.moved(file)) {
            const accepting = modules.filter(m => m.isSelfAccepting);
            if (accepting.length) return accepting;
          }
          for (const m of modules)
            if (m.file === file) this.environment.moduleGraph.invalidateModule(m, new Set(), timestamp, true);
          if (type === 'update' && !movedUpdates.moved(file)) {
            const affected = new Set([file]),
              visited = new Set();
            const visit = module => {
              if (visited.has(module)) return;
              visited.add(module);
              if (module.file) affected.add(module.file);
              for (const importer of module.importers) visit(importer);
            };
            modules.forEach(visit);
            server.ws.send({
              type: 'custom',
              event: 'studio:relinked',
              data: {
                files: [...affected].map(
                  file => '/' + path.relative(path.join(ROOT, 'src'), file).split(path.sep).join('/'),
                ),
              },
            });
          }
          return modules.filter(m => m.file !== file);
        }
        if (
          type === 'update' ||
          !(file.startsWith(PROTOS + path.sep) || file.startsWith(SYSTEM_CONTENT + path.sep) || systemOf(file))
        )
          return;
        for (const m of modules) if (m.file === file) this.environment.moduleGraph.invalidateModule(m);
        return modules.filter(m => m.file !== file);
      },
    },
    async configureServer(server) {
      // The routes the modules add (a server.ts in a module's folder), by module id, loaded through Vite on each request
      // so an edit to a route, or to code it imports, takes effect without a restart. Declarations still restart.
      const serverFiles = Object.fromEntries(SERVER_FILES);
      const routeSections = Object.fromEntries(
        ENABLED_MODULES.filter(m => m.section?.folder).map(m => [
          m.id,
          { folder: m.section.folder, owns: m.section.owns ?? [] },
        ]),
      );
      // The modules whose routes may be about a prototype: the ones with a folder artifact in it.
      const routesOnPrototypes = new Set(
        ENABLED_MODULES.filter(m => m.folderArtifact || m.prototypePages).map(m => m.id),
      );
      const moduleRoutes = async id => (await server.ssrLoadModule(serverFiles[id])).default;
      // Who you are, worked out once (it can call the GitHub CLI), and again if a contributor profile changes.
      let key;
      const me = () => (key === undefined ? (key = resolveContributor()) : key);
      const identityChanged = file => {
        if (path.dirname(file) !== CONTRIBUTORS_DIR) return;
        key = undefined;
        server.ws.send({ type: 'custom', event: 'studio:identity', data: {} });
      };
      for (const event of ['add', 'change', 'unlink']) server.watcher.on(event, identityChanged);
      const folders = dir => {
        try {
          return fs
            .readdirSync(dir, { withFileTypes: true })
            .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
            .map(entry => path.join(dir, entry.name))
            .filter(folder => canonicalDirectory(folder, ROOT));
        } catch {
          return [];
        }
      };
      moves = watchMoves(
        server,
        () =>
          [
            ...folders(PROTOS).flatMap(person =>
              folders(person).map(dir => ({
                dir,
                contributor: path.basename(person),
                address: `/prototypes/${path.basename(person)}/${path.basename(dir)}`,
              })),
            ),
          ].filter(
            scope => fs.existsSync(path.join(scope.dir, 'meta.json')) && owns(scope.contributor, me(), scope.dir),
          ),
        movedUpdates.record,
      );

      server.middlewares.use('/__studio', async (req, res, next) => {
        try {
          if (!sameOrigin(req)) return send(res, 403, { error: 'Only the app can use this.' });
          const url = new URL(req.url ?? '/', 'http://localhost');
          const route = `${req.method} ${url.pathname}`;
          if (Object.hasOwn(FILE_ROUTES, route)) {
            const declared = FILE_ROUTES[route];
            const bytes = declared.reads ? await readBytes(req, declared.reads) : null;
            const body = declared.reads || req.method === 'GET' ? {} : await readJson(req);
            const origin = req.headers['x-studio-tab'];
            try {
              const reply = await answer(
                declared,
                { query: url.searchParams, body, bytes },
                {
                  // Asked only when a route needs it: working it out can take a command.
                  get me() {
                    return me();
                  },
                  // Other tabs update now; the tab that asked (X-Studio-Tab) handles it from the reply.
                  publish: manifest => publishManifest(server, manifest, origin),
                  moves: {
                    flush: moves.flush,
                    capture: moves.capture,
                    record: movedUpdates.record,
                    send: routes =>
                      server.ws.send({
                        type: 'custom',
                        event: 'studio:moves',
                        data: routes.map(moved => ({ origin, ...moved })),
                      }),
                  },
                },
              );
              if (typeof reply !== 'string') return send(res, 200, reply);
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              return res.end(reply);
            } catch (error) {
              if (!(error instanceof RouteError)) throw error;
              return send(res, error.status, { ...error.detail, error: error.message });
            }
          }
          // A route a module adds (its server.ts): POST /__studio/<module>/<route>, for modules that are on, run through
          // the route contract (node/lib/module-routes.ts) with who is asking.
          const added = req.method === 'POST' ? /^\/([a-z][a-z0-9-]*)\/([a-z][a-z0-9-]*)$/.exec(url.pathname) : null;
          if (added && Object.hasOwn(serverFiles, added[1])) {
            const body = await readJson(req);
            const key = me();
            const persisted = readPersistedStudioConfig(ROOT);
            const asker = {
              key,
              id: key ? (persisted.directory.contributorIds?.[key] ?? null) : null,
              role: studioRole(persisted.config, key, Object.keys(loadContributors())),
            };
            try {
              const answer = await callRoute(await moduleRoutes(added[1]), added[2], {
                root: ROOT,
                asker,
                body,
                section: routeSections[added[1]] ?? null,
                prototypes: routesOnPrototypes.has(added[1]),
              });
              return send(res, answer.status, answer.body);
            } catch (e) {
              return send(res, 500, { error: e.message });
            }
          }
          next();
        } catch (error) {
          server.config.logger.error(`[studio-files] ${error.stack ?? error}`);
          if (res.headersSent) res.destroy();
          else send(res, 500, { error: "Couldn't read or save this file. Check its permissions and try again." });
        }
      });

      // Tell the app which prototypes' (or the system content's) files changed, batched.
      /** @type {NodeJS.Timeout | undefined} */
      let timer;
      const changed = new Set();
      // A file's contributor, prototype, and path in it: a prototype's, the system content's, or a system's components.
      const locate = file => {
        for (const owner of knowledgeOwners(ENABLED_MODULES, SYSTEM_SOURCES)) {
          const system = owner.id;
          const source = { dir: owner.root };
          for (const section of Object.keys(SYSTEM_CONTENT_SECTIONS)) {
            const dir = path.join(ROOT, source.dir, section) + path.sep;
            if (file.startsWith(dir))
              return {
                contributor: SYSTEM_CONTENT_KEY,
                prototype: contentId(system, section),
                rel: path.relative(dir, file).split(path.sep).join('/'),
              };
          }
        }
        const system = systemOf(file);
        if (system)
          return {
            contributor: SYSTEMS_KEY,
            prototype: system[0],
            rel: path.relative(system[1], file).split(path.sep).join('/'),
          };
        const [contributor, prototype, ...rest] = path.relative(PROTOS, file).split(path.sep);
        return contributor && !contributor.startsWith('..') && prototype
          ? { contributor, prototype, rel: rest.join('/') }
          : null;
      };
      const onEvent = file => {
        const at = locate(file);
        if (!at) return;
        const { contributor, prototype } = at;
        changed.add(`${contributor}/${prototype}`);
        clearTimeout(timer);
        timer = setTimeout(() => {
          server.ws.send({ type: 'custom', event: 'studio:files', data: [...changed] });
          changed.clear();
        }, BATCH_MS);
      };
      for (const kind of ['add', 'unlink', 'addDir', 'unlinkDir']) server.watcher.on(kind, onEvent);

      // An item file's text changed on disk (an agent, an editor, or a save from the Source view):
      // an open Source view for it reloads or asks. Not batched: it is one file at a time.
      server.watcher.on('change', file => {
        const relative = path.relative(ROOT, file).split(path.sep).join('/');
        if (!relative.startsWith('..') && !path.isAbsolute(relative)) {
          server.ws.send({ type: 'custom', event: 'studio:source', data: { path: relative } });
        }
        const at = locate(file);
        if (
          !at ||
          !(at.contributor === SYSTEM_CONTENT_KEY || at.contributor === SYSTEMS_KEY ? systemContentTypeOf : fileTypeOf)(
            at.rel,
          )
        )
          return;
        const { contributor, prototype, rel } = at;
        server.ws.send({ type: 'custom', event: 'studio:file', data: { contributor, prototype, path: rel } });
      });
    },
  };
}
