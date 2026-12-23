// Local routes for Visuals (POST /__studio/visuals/<route>), on the platform's route contract (defineRoutes): each says
// who may call it, checks its input, and writes through `content`, the section's files with the section's authority.
// Dev only, like every module route. An item (a project) is named by its permanent ID.
//
// record: changes one version's status or direction, in the version's own file: its defineVisual({ … }), the way the
// lofi switch changes a view's /** @lofi */ marker. Picking a version puts its visual's previous pick back in the running,
// since a visual has one. The version is found by the permanent id at the top of its file, inside the project. For the
// project's maintainers.
//
// create: starts a project. It takes a name, a line and a system, makes the person asking its owner and maintainer, and
// writes src/visuals/<project>/meta.json with every field written out. The folder is named from the name, and a taken
// name gets a number. Visuals come after, one by one. For any contributor.
//
// featured: changes the front page board (src/visuals/featured.json, which the module owns: section.owns), for the
// studio's Admins: adds a visual to the end ({ op: 'add', version }), takes it off ({ op: 'remove', version }), or moves
// it one place earlier or later ({ op: 'move', version, by: -1 | 1 }), or changes what its peek says
// ({ op: 'edit', version, words }), where each of line, title, summary and links is new words, or null to follow the
// project again (featuredDefaults). A visual is named by any of its versions, and appears at most once; a prototype's
// file already on the board is named by its own ID.
//
// create-visual: adds a visual to a project. It takes a name, a format, and a visual type that uses it or none, and writes
// <visual>/v01.tsx in a folder named from the name: an empty frame at that format with its permanent identity, for an
// agent to draw (the use-visuals skill). The frame is a starting point, not content, so v01 stays in the running. For the
// project's maintainers.
//
// download: draws visuals at their format's exact size, encoded for the web (node/export.ts), and hands them back to
// download, keeping nothing: one file, or a zip of several. It takes what to export (version IDs; a project or visual
// stands for the version its card shows), the file type (exportPlan.ts FILE_TYPES), the sizes and themes, and the studio's
// own address, which must be this computer's (the browser's origin and base). For any contributor: drawing a view changes
// nothing.
//
// save: draws them the same way into the project's hosted-media/exports/, which Media keeps in the cloud, and records
// each file in the project's exports.json (saved.ts): its version, format, type, size, theme, drawing and who saved it. A
// file saved again replaces the one before. A film is saved as itself. For the project's maintainers, while Media is on.
//
// download-saved: hands back saved exports as one zip, as they were saved. For any contributor.
//
// remove-saved: deletes saved exports from the project and from its exports.json; Media's cleanup deletes the bucket's
// copy once nothing reaches it. For the project's maintainers.
import fs from 'node:fs';
import path from 'node:path';
import { defineRoutes, objectInput, RouteError, type RouteContent } from '#studio/module';
import { createResourceId } from '#studio/files';
import { loadVisualTypes } from './visualTypes.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { withDeclared } from './declaration.ts';
import { EXPORTS_FILE, SAVED_DIR, SAVED_NAME, withSaved, withoutSaved, type SavedFile } from './saved.ts';
import { isFileType, TYPES, type Scale, type Theme } from './exportPlan.ts';
import { FEATURED_FILE, FEATURED_LIMITS, featuredId, isFeaturedLink, type FeaturedEntry, type FeaturedFile } from './featured.ts';

const ID = /^[a-z][a-z0-9-]*$/;
const STUDIO_ID = /^[a-z0-9]{16}$/;
const MAX_DIRECTION = 2000;
const VERSION = /^v\d{2,}\.tsx$/;

// What to draw, in which file type, at which sizes and in which themes, from where: the request every export makes.
function drawingInput(input: Input) {
  const { versions, type, scales, themes, base } = input;
  if (!Array.isArray(versions) || !versions.length || versions.length > 50 || !versions.every(v => typeof v === 'string' && STUDIO_ID.test(v)))
    throw new RouteError('Choose what to export.');
  if (!isFileType(type)) throw new RouteError('Choose WebP, JPEG or PNG.');
  if (!Array.isArray(scales) || !scales.length || !scales.every(s => s === 1 || s === 2)) throw new RouteError('Choose 1×, 2× or both.');
  if (!Array.isArray(themes) || !themes.length || !themes.every(t => t === 'light' || t === 'dark'))
    throw new RouteError('Choose light, dark or both.');
  if (typeof base !== 'string' || !isLocalStudio(base))
    throw new RouteError('Export from the studio on your computer, or run node src/modules/visuals/node/export.ts.');
  return {
    versions: versions as string[],
    type,
    scales: [...new Set(scales as Scale[])].sort(),
    themes: [...new Set(themes as Theme[])],
    base,
  };
}

// Loaded when asked, so the dev server only starts a browser for an export.
async function draw({ versions, type, scales, themes, base }: ReturnType<typeof drawingInput>, saving = false) {
  const exporting = await import('./node/export.ts');
  const drawn = await exporting.drawVisuals({ base, what: versions, type, scales, themes, saving }).catch(error => {
    throw new RouteError((error as Error).message, 500);
  });
  return { drawn, exporting };
}
// The studio's address on this computer: a browser elsewhere (a Codespace's forwarded address) can't be drawn from here.
const isLocalStudio = (base: string) => {
  try {
    const url = new URL(base);
    return /^https?:$/.test(url.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
};

const MAX_TITLE = 80;
const MAX_LINE = 120;

function slugOf(title: string) {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
  return /^[a-z]/.test(base) ? base : `project-${base}`.replace(/-+$/, '');
}

type Input = Record<string, unknown>;
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const itemOf = (input: Input) => (typeof input.item === 'string' ? input.item : '');

// A visual's name is its folder's, so it fits a navigation row after its type's word.
const NAME_MAX = 40;

// Every version file in a project, by the permanent id at the top of each, with the folder (its visual) it's in.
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

const STATUS_OF = { selected: 'selected', rejected: 'rejected', exploring: undefined } as const;
const declaredStatus = (source: string) => /\bstatus\s*:\s*['"]selected['"]/.test(source);

// Which visual a version is in, across every project: <project>/<folder>, or null for no version.
function visualOf(content: RouteContent, version: string) {
  for (const entry of fs.readdirSync(content.dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !ID.test(entry.name)) continue;
    const found = versionsIn(path.join(content.dir, entry.name)).find(v => v.id === version);
    if (found) return `${entry.name}/${found.folder}`;
  }
  return null;
}

// The entry with its peek's words changed: each field given is set, or taken out when null (it follows its project again).
// The fields are written in one order, so the file reads the same however it was edited.
function withWords(entry: FeaturedEntry, words: unknown): FeaturedEntry {
  if (!words || typeof words !== 'object') throw new RouteError('Say what the peek should say.');
  const given = words as Record<string, unknown>;
  const next: FeaturedEntry = { ...entry };
  for (const key of ['line', 'title', 'summary'] as const) {
    if (!(key in given)) continue;
    const value = given[key];
    if (value === null) delete next[key];
    else if (typeof value !== 'string' || value.trim().length > FEATURED_LIMITS[key])
      throw new RouteError(`Keep the ${key} to ${FEATURED_LIMITS[key]} characters.`);
    else next[key] = value.trim();
  }
  if ('links' in given) {
    const links = given.links;
    if (links === null) delete next.links;
    else {
      if (!Array.isArray(links) || !links.length || links.length > FEATURED_LIMITS.links)
        throw new RouteError(`Give it one to ${FEATURED_LIMITS.links} links.`);
      next.links = links.map(link => {
        const label = typeof link?.label === 'string' ? link.label.trim() : '';
        const href = typeof link?.href === 'string' ? link.href.trim() : '';
        if (!label || label.length > FEATURED_LIMITS.label) throw new RouteError(`Give each link a label, up to ${FEATURED_LIMITS.label} characters.`);
        if (!isFeaturedLink(href)) throw new RouteError(`“${href}” isn’t a link a peek can hold: use a Studio address or an https URL.`);
        return { label, href };
      });
    }
  }
  const { line, title, summary, links, clip } = next;
  return {
    ...('file' in next ? { file: next.file, size: next.size } : { visual: next.visual }),
    ...(line !== undefined && { line }),
    ...(title !== undefined && { title }),
    ...(summary !== undefined && { summary }),
    ...(links !== undefined && { links }),
    ...(clip !== undefined && { clip }),
  };
}



export default defineRoutes({
  create: {
    allow: 'contributor',
    input: (body: unknown) => {
      const input = objectInput(body);
      const title = text(input.title);
      const line = text(input.line);
      const systemId = input.systemId === null ? null : typeof input.systemId === 'string' ? input.systemId : undefined;
      if (!title || title.length > MAX_TITLE) throw new RouteError(`Give the project a name, up to ${MAX_TITLE} characters.`);
      if (line.length > MAX_LINE) throw new RouteError(`Keep its line to ${MAX_LINE} characters.`);
      if (systemId === undefined || (systemId !== null && !STUDIO_ID.test(systemId))) throw new RouteError('Choose a system.');
      const base = slugOf(title);
      if (!ID.test(base)) throw new RouteError('Give the project a name with letters in it.');
      return { title, line, systemId, base };
    },
    run: ({ input, asker, content }) => {
      if (!asker.id) throw new RouteError('Set yourself up as a contributor first.', 403);
      let id = input.base;
      for (let n = 2; fs.existsSync(path.join(content!.dir, id)); n++) id = `${input.base}-${n}`;
      const meta = {
        formatVersion: 1,
        studioId: createResourceId(),
        title: input.title,
        line: input.line,
        created: new Date().toISOString().slice(0, 10),
        ownerContributorId: asker.id,
        systemId: input.systemId,
        maintainers: [asker.key],
      };
      content!.write(`${id}/meta.json`, `${JSON.stringify(meta, null, 2)}\n`);
      return { project: id, studioId: meta.studioId };
    },
  },
  'create-visual': {
    allow: 'item-maintainer',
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
    run: ({ input: { name, typeId, format }, item, content }) => {
      // The visual types (visualTypes.ts); a visual may take one, at a format it uses.
      const visualType = typeId === null ? null : loadVisualTypes().types.find(f => f.id === typeId);
      if (visualType === undefined) throw new RouteError('Choose a visual type, or none.');
      if (visualType && !visualType.formats.includes(format))
        throw new RouteError(`Choose a format the ${visualType.label.toLowerCase()} type uses.`);
      const dir = path.join(content!.dir, item!.folder);
      const base = slugOf(name).replace(/^project-/, 'visual-');
      let folder = base;
      for (let n = 2; fs.existsSync(path.join(dir, folder)); n++) folder = `${base}-${n}`;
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
      content!.write(`${item!.folder}/${folder}/v01.tsx`, view);
      return { visual: `${item!.folder}/${folder}`, version: studioId, path: `${folder}/v01.tsx` };
    },
  },
  record: {
    allow: 'item-maintainer',
    item: itemOf,
    input: (body: unknown) => {
      const input = objectInput(body);
      const { version, status, direction } = input;
      if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
      if (status !== undefined && !(typeof status === 'string' && status in STATUS_OF)) throw new RouteError('Unknown status.');
      if (direction !== undefined && (typeof direction !== 'string' || direction.length > MAX_DIRECTION))
        throw new RouteError('Invalid direction.');
      return {
        item: itemOf(input),
        version,
        status: status as keyof typeof STATUS_OF | undefined,
        direction: direction as string | undefined,
      };
    },
    run: ({ input: { version, status, direction }, item, content }) => {
      const all = versionsIn(path.join(content!.dir, item!.folder));
      const target = all.find(v => v.id === version);
      if (!target) throw new RouteError('This version no longer exists.', 404);
      const file = (v: { at: string }) => `${item!.folder}/${v.at}`;
      // Picking this one puts the visual's previous pick back in the running.
      if (status === 'selected')
        for (const other of all)
          if (other.folder === target.folder && other.id !== version && declaredStatus(content!.read(file(other)) ?? ''))
            content!.update(file(other), source => withDeclared(source!, 'status', undefined));
      content!.update(file(target), source => {
        let next = source!;
        if (status !== undefined) next = withDeclared(next, 'status', STATUS_OF[status]);
        if (direction !== undefined) next = withDeclared(next, 'direction', direction.trim() || undefined);
        return next;
      });
      return { ok: true };
    },
  },
  download: {
    allow: 'contributor',
    input: (body: unknown) => drawingInput(objectInput(body)),
    run: async ({ input }) => {
      const { drawn } = await draw(input);
      const bytes = drawn.reduce((sum, d) => sum + d.data.length, 0);
      if (drawn.length === 1)
        return { name: drawn[0]!.name, type: TYPES[drawn[0]!.type].mime, data: drawn[0]!.data.toString('base64'), count: 1, bytes };
      const { zip } = await import('./node/zip.ts');
      const projects = [...new Set(drawn.map(d => d.visual.project))];
      const name = `${projects.length === 1 ? projects[0] : 'visuals'}-exports.zip`;
      return { name, type: 'application/zip', data: zip(drawn.map(d => ({ name: d.name, data: d.data }))).toString('base64'), count: drawn.length, bytes };
    },
  },
  save: {
    allow: 'item-maintainer',
    input: (body: unknown) => {
      const input = objectInput(body);
      if (!itemOf(input)) throw new RouteError('Name the project to save to.');
      return { ...drawingInput(input), item: itemOf(input) };
    },
    item: input => input.item,
    run: async ({ input, item, asker, content, isEnabled }) => {
      // Saved exports are kept in the cloud, which is Media's. Without it, refuse before drawing anything.
      if (!isEnabled('media')) throw new RouteError('Saving keeps exports with the project in the cloud, which needs Media on. Download them instead.', 409);
      const { drawn, exporting } = await draw(input, true);
      if (drawn.some(d => d.visual.project !== item!.folder)) throw new RouteError('Save exports to the project they belong to.');
      const entries = exporting.saveDrawn(drawn, asker.id).get(item!.folder) ?? [];
      content!.updateJson<SavedFile>(`${item!.folder}/${EXPORTS_FILE}`, file => withSaved(file, entries));
      return { saved: entries.map(entry => entry.file), bytes: entries.reduce((sum, entry) => sum + entry.bytes, 0) };
    },
  },
  'download-saved': {
    allow: 'contributor',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { files } = input;
      if (!itemOf(input)) throw new RouteError('Name the project.');
      if (!Array.isArray(files) || !files.length || files.length > 500 || !files.every(f => typeof f === 'string' && SAVED_NAME.test(f)))
        throw new RouteError('Choose saved exports to download.');
      return { item: itemOf(input), files: [...new Set(files as string[])] };
    },
    item: input => input.item,
    run: async ({ input: { files }, item, content }) => {
      const dir = path.join(content!.dir, item!.folder, SAVED_DIR);
      const missing = files.filter(file => !fs.existsSync(path.join(dir, file)));
      if (missing.length)
        throw new RouteError(`${missing.length === 1 ? `${missing[0]} isn’t` : `${missing.length} files aren’t`} on this computer yet. Run pnpm media pull.`, 404);
      const { zip } = await import('./node/zip.ts');
      const data = zip(files.map(name => ({ name, data: fs.readFileSync(path.join(dir, name)) })));
      return { name: `${item!.folder}-exports.zip`, type: 'application/zip', data: data.toString('base64'), count: files.length, bytes: data.length };
    },
  },
  'remove-saved': {
    allow: 'item-maintainer',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { files } = input;
      if (!itemOf(input)) throw new RouteError('Name the project.');
      if (!Array.isArray(files) || !files.length || !files.every(f => typeof f === 'string' && SAVED_NAME.test(f)))
        throw new RouteError('Choose saved exports to remove.');
      return { item: itemOf(input), files: files as string[] };
    },
    item: input => input.item,
    run: ({ input: { files }, item, content }) => {
      const dir = path.join(content!.dir, item!.folder, SAVED_DIR);
      for (const file of files) fs.rmSync(path.join(dir, file), { force: true });
      // An empty folder would show in the project's navigation, which keeps empty folders as made to organize.
      if (fs.existsSync(dir) && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
      content!.updateJson<SavedFile>(`${item!.folder}/${EXPORTS_FILE}`, file => withoutSaved(file, files));
      return { removed: files };
    },
  },
  featured: {
    allow: 'admin',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { op, version, by, words } = input;
      if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
      if (op !== 'add' && op !== 'remove' && op !== 'move' && op !== 'edit') throw new RouteError('Unknown change.');
      if (op === 'move' && by !== -1 && by !== 1) throw new RouteError('Move it by one place.');
      return { op, version, by: by as -1 | 1, words };
    },
    run: ({ input: { op, version, by, words }, content }) => {
      // What's named is a visual, by any of its versions, or a featured prototype file, by its own ID.
      const visual = visualOf(content!, version);
      content!.updateJson<FeaturedFile>(FEATURED_FILE, file => {
        const list: FeaturedFile = file ?? { formatVersion: 1, featured: [] };
        if (list.formatVersion !== 1 || !Array.isArray(list.featured)) throw new RouteError(`${FEATURED_FILE} can’t be read.`);
        const featured = [...list.featured];
        const at = featured.findIndex(entry =>
          'file' in entry ? featuredId(entry) === version : visual !== null && visualOf(content!, entry.visual) === visual,
        );
        if (!visual && at < 0) throw new RouteError('This is no longer here.', 404);
        if (op === 'add') {
          if (at < 0) featured.push({ visual: version });
        } else if (op === 'remove') {
          if (at >= 0) featured.splice(at, 1);
        } else if (op === 'edit') {
          if (at < 0) throw new RouteError('This isn’t featured.', 404);
          featured[at] = withWords(featured[at]!, words);
        } else {
          if (at < 0) throw new RouteError('This isn’t featured.', 404);
          const to = at + by;
          if (to >= 0 && to < featured.length) featured.splice(to, 0, ...featured.splice(at, 1));
        }
        return { ...list, featured };
      });
      return { ok: true };
    },
  },
});
