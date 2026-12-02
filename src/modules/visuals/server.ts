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
// project again (featuredDefaults). A visual is named by any of its versions, and appears at most once.
//
// create-visual: adds a visual to a project. It takes a name, a family and a format that family uses, and writes
// <visual>/v01.tsx in a folder named from the name: an empty frame at that format with its permanent identity, for an
// agent to draw (the use-visuals skill). The frame is a starting point, not content, so v01 stays in the running. For the
// project's maintainers.
//
// export: draws visuals at their format's exact size and encodes them for the web (node/export.ts), into each project's
// exports/ folder, which git ignores. It takes what to export (a project's ID, a visual or a version's ID; a project or
// visual gives its pick), the file type (exportPlan.ts FILE_TYPES), the scale, the theme, and the studio's own address, which must be this computer's (the browser's origin and base). For any
// contributor: exports are made from the views, not changes to them, so they aren't the section's files to guard.
//
// family: an Admin's change to the studio's kinds of visual (families.ts), as files in src/visuals/families/. `edit`
// copies a built-in family's file there, unchanged, to edit (a file already there is left as it is); `add` starts a new
// family from a name, a short word and its formats, with an empty recipe to write. Either answers with the file's path.
import fs from 'node:fs';
import path from 'node:path';
import { defineRoutes, objectInput, RouteError, type RouteContent } from '#studio/module';
import { createResourceId } from '#studio/files';
import { builtInFamily, loadFamilies, STUDIO_FAMILIES } from './families.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { withDeclared } from './declaration.ts';
import { isFileType } from './exportPlan.ts';
import { FEATURED_FILE, FEATURED_LIMITS, isFeaturedLink, type FeaturedEntry, type FeaturedFile } from './featured.ts';

const ID = /^[a-z][a-z0-9-]*$/;
const STUDIO_ID = /^[a-z0-9]{16}$/;
const MAX_DIRECTION = 2000;
const VERSION = /^v\d{2,}\.tsx$/;
// What an export names: a project's or version's ID, or a visual (<project>/<folder>).
const EXPORTABLE = /^[a-z0-9][a-z0-9/-]{0,255}$/;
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

// A visual's name is its folder's, so it fits a navigation row after its family's word.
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
  const { visual, line, title, summary, links, clip } = next;
  return {
    visual,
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
      if (typeof input.family !== 'string') throw new RouteError('Choose what kind of visual it is.');
      const format = input.format as FormatId;
      if (!(format in FORMATS)) throw new RouteError('Choose a format.');
      return { item: itemOf(input), name, familyId: input.family, format };
    },
    run: ({ input: { name, familyId, format }, item, content, root }) => {
      // The studio's families (the module's, as the studio edits and adds to them); a visual takes one, at a format it uses.
      const family = loadFamilies(root).families.find(f => f.id === familyId);
      if (!family) throw new RouteError('Choose what kind of visual it is.');
      if (!family.formats.includes(format))
        throw new RouteError(`Choose a format the ${family.label.toLowerCase()} family uses.`);
      const dir = path.join(content!.dir, item!.folder);
      const base = slugOf(name).replace(/^project-/, 'visual-');
      let folder = base;
      for (let n = 2; fs.existsSync(path.join(dir, folder)); n++) folder = `${base}-${n}`;
      const studioId = createResourceId();
  const view = `/** @studio-id ${studioId} */
import { Frame, defineVisual } from '@module/visuals';

// ${name}. A new visual, still to draw: compose it at its format with the system's components and the product's real
// screens and words (the use-visuals skill).
export const visual = defineVisual({ format: '${format}', family: '${family.id}' });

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
  export: {
    allow: 'contributor',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { what, type, scale, dark, base } = input;
      if (!Array.isArray(what) || !what.length || what.length > 50 || !what.every(w => typeof w === 'string' && EXPORTABLE.test(w)))
        throw new RouteError('Choose what to export.');
      if (!isFileType(type)) throw new RouteError('Choose WebP, JPEG or PNG.');
      if (scale !== 1 && scale !== 2) throw new RouteError('Export at 1x or 2x.');
      if (typeof dark !== 'boolean') throw new RouteError('Say which theme to export in.');
      if (typeof base !== 'string' || !isLocalStudio(base))
        throw new RouteError('Export from the studio on your computer, or run node src/modules/visuals/node/export.ts.');
      return { what: what as string[], type, scale: scale as 1 | 2, dark, base };
    },
    run: async ({ input: { what, type, scale, dark, base }, root }) => {
      // Loaded when asked, so the dev server only starts a browser for an export.
      const { exportVisuals } = await import('./node/export.ts');
      const result = await exportVisuals({ base, what, type, scale, dark }).catch(error => {
        throw new RouteError((error as Error).message, 500);
      });
      return {
        exported: result.exported.map(e => ({ ...e, file: path.relative(root, e.file) })),
        skipped: result.skipped,
      };
    },
  },
  family: {
    allow: 'admin',
    input: (body: unknown) => {
      const input = objectInput(body);
      const { op, id } = input;
      if (op === 'edit') {
        if (typeof id !== 'string' || !ID.test(id)) throw new RouteError('Choose a family to edit.');
        return { op, id } as const;
      }
      if (op !== 'add') throw new RouteError('Unknown change.');
      const label = typeof input.label === 'string' ? input.label.trim() : '';
      const short = typeof input.short === 'string' ? input.short.trim() : '';
      const formats = input.formats;
      if (!label || label.length > 40) throw new RouteError('Name the kind of visual, in up to 40 characters.');
      if (!short || short.length > 16) throw new RouteError('Give it a short word for the navigation, up to 16 characters.');
      if (!Array.isArray(formats) || !formats.length || formats.some(f => typeof f !== 'string' || !(f in FORMATS)))
        throw new RouteError('Choose the formats it’s drawn at.');
      const slug = label.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      if (!ID.test(slug)) throw new RouteError('Start its name with a letter.');
      return { op, id: slug, label, short, formats: [...new Set(formats as FormatId[])] } as const;
    },
    run: ({ input, content, root }) => {
      const file = `${STUDIO_FAMILIES}/${input.id}.md`;
      if (input.op === 'edit') {
        const builtIn = builtInFamily(input.id);
        if (!builtIn) throw new RouteError(`${input.id} isn’t a built-in family.`);
        if (content!.read(file) === undefined) content!.write(file, builtIn);
      } else {
        if (loadFamilies(root).families.some(f => f.id === input.id) || content!.read(file) !== undefined)
          throw new RouteError(`This studio already has a kind called ${input.id}.`);
        content!.write(
          file,
          `---\nlabel: ${input.label}\nshort: ${input.short}\nformats: [${input.formats.join(', ')}]\ndescription: What it's for, in one sentence.\n---\n\n# ${input.label}\n\nWhat it's for, who sees it, and where.\n\n## Compose it\n\n- \n\n## Check it\n\n- \n`,
        );
      }
      return { file: `src/visuals/${file}` };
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
      const visual = visualOf(content!, version);
      if (!visual) throw new RouteError('This version no longer exists.', 404);
      content!.updateJson<FeaturedFile>(FEATURED_FILE, file => {
        const list: FeaturedFile = file ?? { formatVersion: 1, featured: [] };
        if (list.formatVersion !== 1 || !Array.isArray(list.featured)) throw new RouteError(`${FEATURED_FILE} can’t be read.`);
        const featured = [...list.featured];
        const at = featured.findIndex(entry => visualOf(content!, entry.visual) === visual);
        if (op === 'add') {
          if (at < 0) featured.push({ visual: version });
        } else if (op === 'remove') {
          if (at >= 0) featured.splice(at, 1);
        } else if (op === 'edit') {
          if (at < 0) throw new RouteError('This visual isn’t featured.', 404);
          featured[at] = withWords(featured[at]!, words);
        } else {
          if (at < 0) throw new RouteError('This visual isn’t featured.', 404);
          const to = at + by;
          if (to >= 0 && to < featured.length) featured.splice(to, 0, ...featured.splice(at, 1));
        }
        return { ...list, featured };
      });
      return { ok: true };
    },
  },
});
