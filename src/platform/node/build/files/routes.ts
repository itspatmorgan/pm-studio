// What the app can ask the dev server to do with files, during `pnpm dev` only: the published site is static. Each route
// says who may call it, checks what it was sent, and does its work, as a module's routes do (core/modules/routes.ts);
// `answer` holds every one to that. vite-files-plugin.js serves them at /__studio/<name>, for the app's own page alone.
//
// Most are about a folder, named by `contributor` and `prototype`: a prototype's, a system-owned Context or Skills
// section (contributor "system-content"), or a system's components (contributor "systems").
import fs from 'node:fs';
import { RouteError } from '../../../core/modules/routes.ts';
import { SYSTEM_CONTENT_KEY, SYSTEMS_KEY, contentSection } from '../../../core/roots.ts';
import { SKILL_FILE, skillProblems } from '../../../modules/systems/content/skills.ts';
import { createPrototype, renamePrototype } from '../../../modules/prototypes/node/create.js';
import { downloadPrototype } from '../../../modules/prototypes/node/download.js';
import { duplicatePrototype } from '../../../modules/prototypes/node/duplicate.js';
import { loadContributors } from '../../lib/contributors.js';
import { FILE_TYPES, fileTypeOf } from '../../lib/file-types.js';
import { frontmatter } from '../../lib/frontmatter.js';
import { moduleBuilds } from '../../lib/module-builds.js';
import { readPersistedStudioConfig } from '../../lib/persisted-studio-config.js';
import { buildManifest } from '../build-manifest.js';
import { editorFile, openEditor } from './editor.js';
import { IMAGE_FOLDER, MAX_IMAGE_BYTES, saveImage } from './images.js';
import { reveal, runOp, trash } from './ops.js';
import { MAX_SOURCE_BYTES, ROOT, itemFile, prototypeDir, readTree, resolveInside, versionOf } from './paths.js';
import { canChange, canWriteSource, ownedPrototype, ownerError } from './policy.js';
import { documentationSources, sourceFile } from './source.js';

/** Who may call a route.
 * - `anyone`: it isn't about one folder, or its work says who may.
 * - `reader`: it's about a folder, and anyone may read one.
 * - `editor`: whoever may change the files in the folder it names.
 * - `owner`: whoever may change the prototype it names as a whole. Shared folders are nobody's. */
type Allow = 'anyone' | 'reader' | 'editor' | 'owner';

type Manifest = ReturnType<typeof buildManifest>['manifest'];
type Moved = { movedPaths?: string[][]; relinkedFiles?: string[] };

/** What the running dev server does for a route. */
export type Studio = {
  /** Who is asking: their contributor key, or null when nobody is set up. */
  me: string | null;
  /** Sends the manifest to other tabs. The one that asked has it in the reply. */
  publish(manifest: Manifest): void;
  /** References to moved files, which are kept working when they move outside the app too. */
  moves: {
    /** Handles what moved on disk already, before a change or after one made elsewhere. */
    flush(): void;
    /** Takes the files as they are now, so a move just made isn't handled again. */
    capture(): void;
    /** Notes what a change moved, so it doesn't reload the page. */
    record(dir: string, result: Moved): void;
    /** Tells open pages the addresses that changed. */
    send(routes: { from: string; to: string }[]): void;
  };
};

type Folder = { contributor: string; prototype: string };
/** What a request carries: its JSON, or for a route that `reads` bytes, those (null when there are too many). */
export type Sent = { query: URLSearchParams; body: Record<string, unknown>; bytes: Buffer | null };

type FileRoute<Input> = {
  /** Set for a route that's sent a file in place of JSON: the most bytes it may have. */
  reads?: number;
  /** What the route needs from the request. It throws a RouteError when that can't be right. */
  input(sent: Sent): Input;
} & (
  | { allow: 'anyone'; run(context: { input: Input; studio: Studio }): Reply | Promise<Reply> }
  | {
      allow: Exclude<Allow, 'anyone'>;
      /** `dir` is the folder the request names, which this person may use as `allow` says. */
      run(context: { input: Input & Folder; studio: Studio; dir: string }): Reply | Promise<Reply>;
    }
);
/** JSON to answer with, or a page of HTML. */
type Reply = object | string;

const route = <Input>(declared: FileRoute<Input>) => declared as FileRoute<unknown>;

/** Passes on the sentence a file operation throws as the reason it was refused. */
async function refusing<T>(work: () => T | Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throw new RouteError((error as Error).message);
  }
}

const GONE = 'This file no longer exists.';
const folderOf = (from: Record<string, unknown>): Folder => {
  const text = (value: unknown) => (typeof value === 'string' ? value : '');
  return { contributor: text(from.contributor), prototype: text(from.prototype) };
};

export const FILE_ROUTES: Record<string, FileRoute<unknown>> = {
  /** Your contributor key and name. */
  'GET /me': route({
    allow: 'anyone',
    input: () => null,
    run: ({ studio: { me } }) => ({ key: me, name: (me && loadContributors()[me]?.name) || null }),
  }),

  /** The folder's files and folders. */
  'GET /files': route({
    allow: 'reader',
    input: () => ({}),
    run: ({ dir }) => ({ files: readTree(dir) }),
  }),

  /** An item's text and its version. */
  'GET /file': route({
    allow: 'reader',
    input: ({ query }) => ({ path: query.get('path') }),
    run: ({ input, dir }) => {
      const file = itemFile(dir, input.path, input.contributor);
      if (!file) throw new RouteError(GONE, 404);
      if (fs.statSync(file).size > MAX_SOURCE_BYTES)
        throw new RouteError('This file is too large to show here. Open it in your editor.', 413);
      const content = fs.readFileSync(file, 'utf8');
      return { content, version: versionOf(content) };
    },
  }),

  /** Saves an item's text over the version it was read at. */
  'POST /write': route({
    allow: 'editor',
    input: ({ body }) => ({ path: body.path, content: body.content, base: body.base }),
    run: ({ input: { contributor, prototype, path, content, base }, dir }) => {
      const file = itemFile(dir, path, contributor);
      if (!file || typeof path !== 'string') throw new RouteError(GONE, 404);
      if (typeof content !== 'string' || Buffer.byteLength(content) > MAX_SOURCE_BYTES)
        throw new RouteError('This file is too large to save here. Keep files under 750 KB.', 413);
      // Never overwrite a version you haven't seen: if it changed on disk since you opened it, say so.
      const previous = fs.readFileSync(file, 'utf8');
      if (versionOf(previous) !== base)
        throw new RouteError('This file changed on disk since you opened it.', 409, { code: 'changed' });
      if (contributor !== SYSTEM_CONTENT_KEY && contributor !== SYSTEMS_KEY) keepsIdentity(path, previous, content);
      fs.writeFileSync(file, content);
      // Saving is never blocked, but a skill that's out of the format is said so now, not at the next build.
      const [skill = '', ...rest] = path.split('/');
      const isSkill =
        contributor === SYSTEM_CONTENT_KEY && contentSection(prototype) === 'skills' && rest.join('/') === SKILL_FILE;
      return { version: versionOf(content), warnings: isSkill ? skillProblems(skill, frontmatter(content)) : [] };
    },
  }),

  /** Saves the image in the body as a file in a prototype. */
  'POST /image': route({
    allow: 'owner',
    reads: MAX_IMAGE_BYTES,
    input: ({ query, bytes }) => ({ name: query.get('name'), bytes }),
    run: async ({ input: { name, bytes }, dir }) => {
      if (!bytes) throw new RouteError('This image is over 25 MB. Make it smaller and add it again.', 413);
      // A module that keeps files outside Git takes it when it can; otherwise it's committed like any other file.
      const kept = moduleBuilds().find(([, build]) => build.keeps?.takesFiles())?.[1].keeps;
      const limitKB = kept ? MAX_IMAGE_BYTES / 1024 : readPersistedStudioConfig(ROOT).config.assetLimitKB;
      return {
        path: await refusing(() => saveImage(dir, { folder: kept?.folder ?? IMAGE_FOLDER, name, bytes, limitKB })),
      };
    },
  }),

  /** Changes files in a folder (ops.js): `op` is one of these.
   * - `create { path: folder, name, dir? }`: a new file, from its type's template, or a folder
   * - `rename { path, name }` and `move { path, to: folder }`, where "" is the folder's top level
   * - `delete { path }`: to the Trash, or .trash/ at the repository's root
   * - `reorder { path, to?, before? }`: put it before another in its folder (last, when `before` is empty), moving it to
   *   folder `to` first if given; saved in meta.json "order"
   * - `meta { title?, status?, cover? }`: edit meta.json */
  'POST /op': route({
    allow: 'editor',
    input: ({ body }) => {
      if (body.contributor === SYSTEMS_KEY)
        throw new RouteError('Use the Systems owner routes for component operations.');
      return { change: body };
    },
    run: ({ input: { contributor, prototype, change }, studio, dir }) =>
      refusing(() => {
        const shared = contributor === SYSTEM_CONTENT_KEY;
        studio.moves.flush();
        const result: Moved = runOp(dir, change, shared ? contentSection(prototype) : null);
        studio.moves.record(dir, result);
        studio.moves.capture();
        const { manifest } = buildManifest();
        studio.publish(manifest);
        if (result.movedPaths?.length && !shared) {
          const address = (file: string) =>
            [`/prototypes/${contributor}/${prototype}`]
              .concat(
                file
                  .replace(/\.[^./]+$/, '')
                  .split('/')
                  .map(encodeURIComponent),
              )
              .join('/');
          studio.moves.send(result.movedPaths.map(([from, to]) => ({ from: address(from!), to: address(to!) })));
        }
        return { ...result, manifest };
      }),
  }),

  /** Shows a file in Finder, or your system's file browser. */
  'POST /reveal': route({
    allow: 'reader',
    input: ({ body }) => ({ path: body.path ?? '' }),
    run: async ({ input, dir }) => {
      const file = resolveInside(dir, input.path);
      if (!file) throw new RouteError(GONE, 404);
      await reveal(file);
      return { ok: true };
    },
  }),

  /** Opens a source file in an installed editor, or shows it in Finder and says why. */
  'POST /editor': route({
    allow: 'anyone',
    input: ({ body }) => {
      const file = editorFile(ROOT, body.path);
      if (!file) throw new RouteError('This source file no longer exists.', 404);
      return file;
    },
    run: async ({ input }) => {
      try {
        return await openEditor(input, { reveal });
      } catch {
        throw new RouteError(
          "Couldn't open an editor or Finder. Use Edit source in Studio, or copy the file path.",
          500,
        );
      }
    },
  }),

  /** Reads, saves or shows a file the platform's or a module's documentation is made from. */
  'POST /documentation': route({
    allow: 'anyone',
    input: ({ body }) => body,
    run: async ({ input, studio }) => {
      const allowed = documentationSources(ROOT, buildManifest({ write: false, quiet: true }).manifest);
      if (input.action === 'write' && !canWriteSource(studio.me, input.path, ROOT, input.content))
        throw new RouteError(
          'Only an Admin can edit platform and module documentation. You can propose changes in a pull request.',
          403,
        );
      const { status = 200, body, reveal: file } = sourceFile(ROOT, allowed, input);
      if (status !== 200) throw new RouteError(body.error ?? GONE, status, body);
      if (file) await reveal(file);
      return body;
    },
  }),

  /** A new prototype in your folder, like `pnpm new`. */
  'POST /prototype': route({
    allow: 'anyone',
    input: ({ body }) => ({ title: body.title, system: body.system }),
    run: ({ input, studio }) =>
      refusing(() => {
        const { slug, manifest } = createPrototype({ ...input, key: studio.me });
        studio.publish(manifest);
        return { contributor: studio.me, prototype: slug, manifest };
      }),
  }),

  /** Retitles a prototype, which renames its folder too. */
  'POST /prototype-rename': route({
    allow: 'owner',
    input: ({ body }) => ({ title: body.title }),
    run: ({ input, studio }) =>
      refusing(() => {
        const { id, manifest } = renamePrototype({ key: input.contributor, id: input.prototype, title: input.title });
        studio.moves.flush();
        studio.moves.capture();
        studio.publish(manifest);
        return { prototype: id, manifest };
      }),
  }),

  /** Copies a prototype. */
  'POST /prototype-duplicate': route({
    allow: 'owner',
    input: ({ body }) => ({ title: body.title, system: body.system }),
    run: ({ input: { contributor, prototype, title, system }, studio }) =>
      refusing(() => {
        const { id, manifest } = duplicatePrototype({ key: contributor, id: prototype, title, system });
        studio.publish(manifest);
        return { prototype: id, manifest };
      }),
  }),

  /** Any prototype as one HTML file (prototypes/node/download.js). */
  'POST /prototype-download': route({
    allow: 'reader',
    input: () => ({}),
    run: ({ input }) => refusing(() => downloadPrototype({ key: input.contributor, id: input.prototype })),
  }),

  /** Moves a prototype to the Trash. */
  'POST /prototype-delete': route({
    allow: 'owner',
    input: () => ({}),
    run: ({ studio, dir }) => {
      const trashedTo = trash(dir);
      const { manifest } = buildManifest();
      studio.publish(manifest);
      return { trashedTo, manifest };
    },
  }),
};

/** An item keeps the permanent ID in its source. */
function keepsIdentity(file: string, previous: string, content: string) {
  const identity = FILE_TYPES[fileTypeOf(file)!]?.identity;
  if (!identity) return;
  let same: boolean;
  try {
    same = identity.read(previous) === identity.read(content);
  } catch (error) {
    throw new RouteError((error as Error).message, 400, { code: 'identity' });
  }
  if (!same)
    throw new RouteError('Keep the artifact’s permanent studio ID when editing its source.', 409, { code: 'identity' });
}

/** The folder a request names, once this person may use it as `allow` says. */
function folderFor(allow: Exclude<Allow, 'anyone'>, { contributor, prototype }: Folder, me: string | null): string {
  if (allow === 'owner') {
    const owned = ownedPrototype(contributor, prototype, me);
    if (!owned.dir) throw new RouteError(owned.error!, owned.status);
    return owned.dir;
  }
  const dir = prototypeDir(contributor, prototype);
  if (!dir) throw new RouteError('This prototype no longer exists.', 404);
  if (allow === 'editor' && !canChange(contributor, me, dir)) throw new RouteError(ownerError(contributor, me), 403);
  return dir;
}

/** Runs a route for one request. It throws a RouteError for what the person should act on, and anything else is a fault. */
export async function answer(declared: FileRoute<unknown>, sent: Sent, studio: Studio): Promise<Reply> {
  const input = declared.input(sent);
  if (declared.allow === 'anyone') return declared.run({ input, studio });
  const folder = folderOf({ ...Object.fromEntries(sent.query), ...sent.body });
  const dir = folderFor(declared.allow, folder, studio.me);
  return declared.run({ input: { ...(input as object), ...folder }, studio, dir });
}
