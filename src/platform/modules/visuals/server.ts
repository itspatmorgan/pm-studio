// Local routes for Visuals (POST /__studio/visuals/<route>), on the platform's route contract (defineRoutes): each says
// who may call it, checks its input, and writes through the item's own files (`item.files`) with the item's authority.
// Dev only, like every module route. An item, a prototype, is named by its permanent ID.
//
// make-current: makes a version its visual's current one, in the versions' own files: the newest is by itself, and an older
// one says `current: true` in its defineVisual({ … }). The version is found by the permanent id at the top of its file,
// inside the prototype. For whoever may change the prototype.
//
// adjust: sets a version's adjustments, in its own file (node/adjust.ts). For whoever may change the prototype.
//
// adjust-new: puts a version's adjustments in a new version instead, a copy of it with the next number, and sets the version
// back to how it was. For whoever may change the prototype.
//
// create-visual: adds a visual to a prototype. It takes a name, a format, and a visual type that uses it or none, and writes
// <visual>/v01.tsx in a folder named from the name: an empty frame at that format with its permanent identity, for an
// agent to draw (the use-visuals skill). The frame is a starting point, not content. For whoever may change
// the prototype.
//
// download: draws visuals at their format's exact size, encoded for the web (node/export.ts), and hands them back to
// download, keeping nothing: one file, or a zip of several. It takes what to export (version IDs; a prototype or visual
// stands for the version its card shows), the file type (exportPlan.ts FILE_TYPES), the sizes and themes, and the studio's
// own address, which must be this computer's (the browser's origin and base). For any contributor: drawing a view changes
// nothing.
//
// save: draws them the same way into the prototype's hosted-media/exports/, which Media keeps in the cloud, and records
// each file in the prototype's exports.json (saved.ts): its version, format, type, size, theme, drawing and who saved it. A
// file saved again replaces the one before. For whoever may change the prototype, while Media is on.
//
// download-saved: hands back saved exports as one zip, as they were saved. For any contributor.
//
// ready: for a version another module exports (node/made.ts), whether each theme can be made now, and what would change that,
// such as filming it. For any contributor.
//
// prepare: does what `ready` named, in one theme. It may take minutes; asking again while it runs waits for the same work.
// For whoever may change the prototype.
//
// watch: hands back such a version's video in one theme, at its smallest size, to watch before it's exported. For any contributor.
//
// remove-saved: deletes saved exports from the prototype and from its exports.json; Media's cleanup deletes the bucket's
// copy once nothing reaches it. For whoever may change the prototype.
import fs from 'node:fs';
import path from 'node:path';
import { defineRoutes, objectInput, RouteError } from '#studio/module';
import { createResourceId } from '#studio/files';
import { loadVisualTypes, systemOf } from './visualTypes.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import type { Setting } from './lib/adjust.ts';
import { typesFor } from './visuals.ts';
import { readDeclaration, withDeclared } from './declaration.ts';
import { EXPORTS_FILE, SAVED_DIR, SAVED_NAME, withSaved, withoutSaved, type SavedFile } from './saved.ts';
import { SAVED_TYPES, isFileType, isSavedType, type SavedType, type Scale, type Theme } from './exportPlan.ts';
import { withAdjusted } from './node/adjust.ts';
import { makerOf } from './node/made.ts';

const STUDIO_ID = /^[a-z0-9]{16}$/;
const VERSION = /^v\d{2,}\.tsx$/;

// What to draw, in which file type, at which sizes and in which themes, from where: the request every export makes.
function drawingInput(input: Input) {
  const { versions, type, scales, themes, base } = input;
  const { types = [], sizes = [] } = (input.made ?? {}) as {
    types?: unknown;
    sizes?: unknown;
  };
  if (
    !Array.isArray(versions) ||
    !versions.length ||
    versions.length > 50 ||
    !versions.every(v => typeof v === 'string' && STUDIO_ID.test(v))
  )
    throw new RouteError('Choose what to export.');
  if (!isFileType(type)) throw new RouteError('Choose WebP, JPEG or PNG.');
  if (!Array.isArray(scales) || !scales.length || !scales.every(s => s === 1 || s === 2))
    throw new RouteError('Choose 1×, 2× or both.');
  if (!Array.isArray(themes) || !themes.length || !themes.every(t => t === 'light' || t === 'dark'))
    throw new RouteError('Choose light, dark or both.');
  if (!Array.isArray(types) || !types.every(isSavedType)) throw new RouteError('Choose a file type it’s made in.');
  if (!Array.isArray(sizes) || !sizes.every(s => typeof s === 'string')) throw new RouteError('Choose a size.');
  if (typeof base !== 'string' || !isLocalStudio(base))
    throw new RouteError(
      'Export from the studio on your computer, or run node src/platform/modules/visuals/node/export.ts.',
    );
  return {
    versions: versions as string[],
    type,
    scales: [...new Set(scales as Scale[])].sort(),
    themes: [...new Set(themes as Theme[])],
    made: { types: types as SavedType[], sizes: sizes as string[] },
    base,
  };
}

// Loaded when asked, so the dev server only starts a browser for an export.
async function draw({ versions, base, ...settings }: ReturnType<typeof drawingInput>) {
  const exporting = await import('./node/export.ts');
  const drawn = await exporting.drawVisuals({ base, what: versions, ...settings }).catch(error => {
    throw new RouteError((error as Error).message, 500);
  });
  return { drawn, exporting };
}
// The studio's address on this computer: a browser on another computer can't be drawn from here.
const isLocalStudio = (base: string) => {
  try {
    const url = new URL(base);
    return /^https?:$/.test(url.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
};

function slugOf(name: string) {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
  return /^[a-z]/.test(base) ? base : `visual-${base}`.replace(/-+$/, '');
}

type Input = Record<string, unknown>;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const itemOf = (input: Input) => (typeof input.item === 'string' ? input.item : '');

// A visual's name is its folder's, so it fits a navigation row after its type's word.
const NAME_MAX = 40;
// Where saved exports go, which the build doesn't look for visuals in.
const MEDIA_DIR = SAVED_DIR.split('/')[0]!;

// Every version file in a prototype, by the permanent id at the top of each, with the folder (its visual) it's in.
function versionsIn(dir: string, folder = ''): { id: string; file: string; folder: string; at: string }[] {
  return fs.readdirSync(path.join(dir, folder), { withFileTypes: true }).flatMap(entry => {
    const at = folder ? `${folder}/${entry.name}` : entry.name;
    if (entry.isDirectory() && !entry.name.startsWith('.')) return versionsIn(dir, at);
    if (!folder || !entry.isFile() || !VERSION.test(entry.name)) return [];
    const file = path.join(dir, at);
    const id = /@studio-id ([a-z0-9]+)/.exec(fs.readFileSync(file, 'utf8').slice(0, 200))?.[1];
    return id ? [{ id, file, folder, at }] : [];
  });
}

// A version, and what its adjustments are to be set to.
function adjustInput(body: unknown) {
  const input = objectInput(body);
  const { version } = input;
  if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
  return { item: itemOf(input), version, setting: settingIn(input.setting) };
}
function settingIn(value: unknown) {
  const setting = objectInput(value);
  if (!Object.values(setting).every(each => typeof each === 'number' || typeof each === 'string'))
    throw new RouteError('Set each adjustment to a number or a choice.');
  return setting as Setting;
}
function adjusted(source: string, setting: Setting) {
  try {
    return withAdjusted(source, setting);
  } catch (error) {
    throw new RouteError((error as Error).message);
  }
}

// A version another module exports, in one theme: what the ready, prepare and watch routes are about.
function madeInput(body: unknown) {
  const input = objectInput(body);
  const { version, theme } = input;
  if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
  if (theme !== 'light' && theme !== 'dark') throw new RouteError('Choose light or dark.');
  return { item: itemOf(input), version, theme: theme as Theme };
}
function makerIn(root: string, item: { path: string; files: { dir: string } }, version: string) {
  const target = versionsIn(item.files.dir).find(v => v.id === version);
  const maker = target && makerOf(root, `${item.path}/${target.at}`);
  if (!maker) throw new RouteError('This version is exported as a picture.', 404);
  return maker;
}
// What's being prepared now, by version and theme, so a dialog closed and opened again finds it still going.
const preparing = new Map<string, Promise<void>>();

export default defineRoutes({
  'create-visual': {
    allow: 'item-editor',
    item: itemOf,
    input: (body: unknown) => {
      const input = objectInput(body);
      const name = text(input.name);
      if (!name || name.length > NAME_MAX) throw new RouteError(`Give it a short name, up to ${NAME_MAX} characters.`);
      if (input.type != null && typeof input.type !== 'string') throw new RouteError('Choose a visual type, or none.');
      const format = input.format as FormatId;
      if (!(format in FORMATS)) throw new RouteError('Choose a format.');
      return { item: itemOf(input), name, typeId: (input.type as string | null | undefined) ?? null, format };
    },
    run: ({ input: { name, typeId, format }, item, root }) => {
      // The visual types (visualTypes.ts); a visual may take one, at a format it uses.
      const visualType =
        typeId === null ? null : typesFor(loadVisualTypes(root).types, systemOf(item!.meta)).find(f => f.id === typeId);
      if (visualType === undefined) throw new RouteError('Choose a visual type, or none.');
      if (visualType && !visualType.formats.includes(format))
        throw new RouteError(`Choose a format the ${visualType.label.toLowerCase()} type uses.`);
      const { dir, write } = item!.files;
      const base = slugOf(name);
      let folder = base;
      for (let n = 2; folder === MEDIA_DIR || fs.existsSync(path.join(dir, folder)); n++) folder = `${base}-${n}`;
      const studioId = createResourceId();
      const view = `/** @studio-id ${studioId} */
import { Frame, defineVisual } from '@module/visuals';

// ${name}. A new visual, still to draw: compose it at its format with the system's components and the product's real
// screens and words (the use-visuals skill).
export const visual = defineVisual({ format: '${format}'${visualType ? `, type: '${visualType.id}'` : ''} });

export default function Visual() {
  return <Frame format={visual.format}>{null}</Frame>;
}
`;
      write(`${folder}/v01.tsx`, view);
      return { visual: `${item!.path}/${folder}`, version: studioId, path: `${folder}/v01.tsx` };
    },
  },
  'make-current': {
    allow: 'item-editor',
    item: itemOf,
    input: (body: unknown) => {
      const input = objectInput(body);
      const { version } = input;
      if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
      return { item: itemOf(input), version };
    },
    run: ({ input: { version }, item }) => {
      const { files } = item!;
      const all = versionsIn(files.dir);
      const target = all.find(v => v.id === version);
      if (!target) throw new RouteError('This version no longer exists.', 404);
      const versions = all.filter(v => v.folder === target.folder).sort((a, b) => a.at.localeCompare(b.at));
      for (const each of versions) {
        // The newest is current by itself.
        const says = each === target && each !== versions.at(-1);
        if (says !== Boolean(readDeclaration(files.read(each.at) ?? '')?.current))
          files.update(each.at, source => withDeclared(source!, 'current', says || undefined));
      }
      return { ok: true };
    },
  },
  adjust: {
    allow: 'item-editor',
    item: itemOf,
    input: adjustInput,
    run: ({ input: { version, setting }, item }) => {
      const { files } = item!;
      const target = versionsIn(files.dir).find(v => v.id === version);
      if (!target) throw new RouteError('This version no longer exists.', 404);
      files.update(target.at, source => adjusted(source!, setting));
      return { ok: true };
    },
  },
  'adjust-new': {
    allow: 'item-editor',
    item: itemOf,
    input: (body: unknown) => ({ ...adjustInput(body), was: settingIn(objectInput(body).was) }),
    run: ({ input: { version, setting, was }, item }) => {
      const { files } = item!;
      const all = versionsIn(files.dir);
      const target = all.find(v => v.id === version);
      if (!target) throw new RouteError('This version no longer exists.', 404);
      const source = files.read(target.at)!;
      const last = Math.max(
        ...fs
          .readdirSync(path.join(files.dir, target.folder))
          .filter(name => VERSION.test(name))
          .map(name => Number.parseInt(name.slice(1), 10)),
      );
      const studioId = createResourceId();
      // What only the version it's from says of itself stays with that one.
      const copy = (['current', 'live', 'note'] as const).reduce(
        (each, key) => withDeclared(each, key, undefined),
        adjusted(source, setting).replace(`@studio-id ${version}`, `@studio-id ${studioId}`),
      );
      const before = adjusted(source, was);
      files.write(`${target.folder}/v${String(last + 1).padStart(2, '0')}.tsx`, copy);
      files.update(target.at, () => before);
      return { version: studioId };
    },
  },
  download: {
    allow: 'contributor',
    input: (body: unknown) => drawingInput(objectInput(body)),
    run: async ({ input }) => {
      const { drawn } = await draw(input);
      const bytes = drawn.reduce((sum, d) => sum + d.data.length, 0);
      if (drawn.length === 1)
        return {
          name: drawn[0]!.name,
          type: SAVED_TYPES[drawn[0]!.type].mime,
          data: drawn[0]!.data.toString('base64'),
          count: 1,
          bytes,
        };
      const { zip } = await import('./node/zip.ts');
      const prototypes = [...new Set(drawn.map(d => d.visual.prototype))];
      const name = `${prototypes.length === 1 ? path.posix.basename(prototypes[0]!) : 'visuals'}-exports.zip`;
      return {
        name,
        type: 'application/zip',
        data: zip(drawn.map(d => ({ name: d.name, data: d.data }))).toString('base64'),
        count: drawn.length,
        bytes,
      };
    },
  },
  save: {
    allow: 'item-editor',
    input: (body: unknown) => {
      const input = objectInput(body);
      if (!itemOf(input)) throw new RouteError('Name the prototype to save to.');
      return { ...drawingInput(input), item: itemOf(input) };
    },
    item: input => input.item,
    run: async ({ input, item, asker, isEnabled }) => {
      // Saved exports are kept in the cloud, which is Media's. Without it, refuse before drawing anything.
      if (!isEnabled('media'))
        throw new RouteError(
          'Saving keeps exports with the prototype in the cloud, which needs Media on. Download them instead.',
          409,
        );
      const { drawn, exporting } = await draw(input);
      if (drawn.some(d => d.visual.prototypeStudioId !== item!.id))
        throw new RouteError('Save exports to the prototype they belong to.');
      const entries = [...exporting.saveDrawn(drawn, asker.id).values()].flat();
      item!.files.updateJson<SavedFile>(EXPORTS_FILE, file => withSaved(file, entries));
      return { saved: entries.map(entry => entry.file), bytes: entries.reduce((sum, entry) => sum + entry.bytes, 0) };
    },
  },
  ready: {
    allow: 'contributor',
    item: itemOf,
    input: madeInput,
    run: ({ input: { version, theme }, item, root }) => {
      const { file, module } = makerIn(root, item!, version);
      return {
        ...module.ready(file, { theme }),
        preparing: preparing.has(`${version} ${theme}`),
      };
    },
  },
  prepare: {
    allow: 'item-editor',
    item: input => input.item,
    input: (body: unknown) => {
      const { base } = objectInput(body);
      if (typeof base !== 'string' || !isLocalStudio(base))
        throw new RouteError('Do this from the studio on your computer.');
      return { ...madeInput(body), base };
    },
    run: async ({ input: { version, theme, base }, item, root }) => {
      const { file, module } = makerIn(root, item!, version);
      const key = `${version} ${theme}`;
      if (!preparing.has(key))
        preparing.set(
          key,
          module.prepare(file, { theme }, { base }).finally(() => preparing.delete(key)),
        );
      await preparing.get(key)!.catch(error => {
        throw new RouteError((error as Error).message, 500);
      });
      return { ok: true };
    },
  },
  watch: {
    allow: 'contributor',
    item: itemOf,
    input: madeInput,
    run: async ({ input: { version, theme }, item, root }) => {
      const { file, module, offer } = makerIn(root, item!, version);
      const now = module.ready(file, { theme });
      if (!now.ready) throw new RouteError(now.why, 409);
      const { width, height } = [...offer.sizes].sort((a, b) => a.width - b.width)[0]!;
      const data = await module.make(file, {
        type: 'mp4',
        width,
        height,
        theme,
        still: 0,
      });
      return { type: SAVED_TYPES.mp4.mime, data: data.toString('base64') };
    },
  },
  'download-saved': {
    allow: 'contributor',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { files } = input;
      if (!itemOf(input)) throw new RouteError('Name the prototype.');
      if (
        !Array.isArray(files) ||
        !files.length ||
        files.length > 500 ||
        !files.every(f => typeof f === 'string' && SAVED_NAME.test(f))
      )
        throw new RouteError('Choose saved exports to download.');
      return { item: itemOf(input), files: [...new Set(files as string[])] };
    },
    item: input => input.item,
    run: async ({ input: { files }, item }) => {
      const dir = path.join(item!.files.dir, SAVED_DIR);
      const missing = files.filter(file => !fs.existsSync(path.join(dir, file)));
      if (missing.length)
        throw new RouteError(
          `${missing.length === 1 ? `${missing[0]} isn’t` : `${missing.length} files aren’t`} on this computer yet. Run pnpm media pull.`,
          404,
        );
      const { zip } = await import('./node/zip.ts');
      const data = zip(files.map(name => ({ name, data: fs.readFileSync(path.join(dir, name)) })));
      return {
        name: `${item!.folder}-exports.zip`,
        type: 'application/zip',
        data: data.toString('base64'),
        count: files.length,
        bytes: data.length,
      };
    },
  },
  'remove-saved': {
    allow: 'item-editor',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { files } = input;
      if (!itemOf(input)) throw new RouteError('Name the prototype.');
      if (!Array.isArray(files) || !files.length || !files.every(f => typeof f === 'string' && SAVED_NAME.test(f)))
        throw new RouteError('Choose saved exports to remove.');
      return { item: itemOf(input), files: files as string[] };
    },
    item: input => input.item,
    run: ({ input: { files }, item }) => {
      const dir = path.join(item!.files.dir, SAVED_DIR);
      for (const file of files) fs.rmSync(path.join(dir, file), { force: true });
      // An empty folder would show in the prototype's navigation, which keeps empty folders as made to organize.
      if (fs.existsSync(dir) && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
      item!.files.updateJson<SavedFile>(EXPORTS_FILE, file => withoutSaved(file, files));
      return { removed: files };
    },
  },
});
