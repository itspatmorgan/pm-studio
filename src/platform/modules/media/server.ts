// Media's routes, while the app runs locally (POST /__studio/media/<name>). `status` says how the hosted files at the paths
// it's given stand, for the marks other pages show beside them (app.tsx). Reading only, for any contributor.
//
// The others are for a prototype's Media page (MediaPage.tsx), and name it by its permanent ID:
// - files: every hosted file it has, where it is, what it was made from and what uses it. For any contributor.
// - fetch: downloads ones that are only in the cloud, so they can be opened. For any contributor.
// - remove: deletes files here and from the prototype. For whoever may change the prototype.
import path from 'node:path';
import { defineRoutes, objectInput, RouteError } from '#studio/module';
import { readConfig } from './node/config.ts';
import { drop, fileStates, pull } from './node/media.ts';
import { described, filesIn, forgetMade } from './node/files.ts';

const MAX_PATHS = 5000;
const RELATIVE = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[^\0\\]{1,512}$/s;

const itemOf = (body: unknown) => {
  const { item } = objectInput(body);
  if (typeof item !== 'string' || !item) throw new RouteError('Name the prototype.');
  return item;
};
// Files by their paths in the prototype, which `files` gave.
const chosen = (body: unknown) => {
  const { files } = objectInput(body);
  if (
    !Array.isArray(files) ||
    !files.length ||
    files.length > 5000 ||
    !files.every(f => typeof f === 'string' && RELATIVE.test(f))
  )
    throw new RouteError('Choose files.');
  return { item: itemOf(body), files: [...new Set(files as string[])] };
};
/** Refuses a path that isn't one of the prototype's hosted files, so nothing else can be reached this way. */
const hostedOnly = (root: string, prototype: string, files: readonly string[]) => {
  const has = new Set(filesIn(root, prototype).map(file => file.path));
  if (!files.every(file => has.has(file)))
    throw new RouteError('Those files aren’t there any more. Reload the page.', 409);
  return files.map(file => path.join(root, prototype, file));
};

export default defineRoutes({
  status: {
    allow: 'contributor',
    input: (body: unknown) => {
      const { paths } = objectInput(body);
      if (
        !Array.isArray(paths) ||
        paths.length > MAX_PATHS ||
        !paths.every(p => typeof p === 'string' && RELATIVE.test(p))
      )
        throw new RouteError(`Give up to ${MAX_PATHS} repository paths.`);
      return { paths: paths as string[] };
    },
    run: async ({ input: { paths }, root }) => ({
      files: await fileStates(root, paths),
      /** Whether Media is set up, so what isn't uploaded yet is on its way. */
      ready: Boolean(readConfig(root)?.gateway),
    }),
  },
  files: {
    allow: 'contributor',
    input: (body: unknown) => ({ item: itemOf(body) }),
    item: input => input.item,
    run: ({ item, root }) => {
      return { files: described(root, item!.path), keepDays: readConfig(root)?.keepDays ?? 0 };
    },
  },
  fetch: {
    allow: 'contributor',
    input: chosen,
    item: input => input.item,
    run: async ({ input, item, root }) => {
      const paths = hostedOnly(root, item!.path, input.files);
      const gateway = readConfig(root)?.gateway;
      if (!gateway) throw new RouteError('Media isn’t set up.', 409);
      await pull(root, { gateway, log: () => {} }, paths).catch(error => {
        throw new RouteError((error as Error).message, 502);
      });
      return { fetched: input.files };
    },
  },
  remove: {
    allow: 'item-editor',
    input: chosen,
    item: input => input.item,
    run: ({ input, item, root }) => {
      drop(root, hostedOnly(root, item!.path, input.files));
      forgetMade(item!.files, input.files);
      return { removed: input.files };
    },
  },
});
