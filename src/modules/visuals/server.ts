// Local routes for the visual page (POST /__studio/visuals/<route>). Dev only, like every module route, and only for a
// project's maintainers (meta.json "maintainers").
//
// record: changes one version's status or direction, in the version's own file: its defineVisual({ … }), the way the
// lofi switch changes a view's /** @lofi */ marker. Picking a version puts its visual's previous pick back in the running,
// since a visual has one. The version is found by the permanent id at the top of its file, inside the project.
//
// create: starts a project. It takes a name, a line and a system, makes the person asking its owner and maintainer, and
// writes src/visuals/<project>/meta.json with every field written out. The folder is named from the name, and a taken
// name gets a number. Visuals come after, one by one.
//
// featured: changes the front page board (src/visuals/featured.json), for the studio's Admins: adds a visual to the end
// ({ op: 'add', version }), takes it off ({ op: 'remove', version }), or moves it one place earlier or later
// ({ op: 'move', version, by: -1 | 1 }), or changes what its peek says ({ op: 'edit', version, words }), where each of
// line, title, summary and links is new words, or null to follow the project again (featuredDefaults). A visual is named
// by any of its versions, and appears at most once.
//
// create-visual: adds a visual to a project. It takes a name, a family and a format that family uses, and writes
// <visual>/v01.tsx in a folder named from the name: an empty frame at that format with its permanent identity, for an
// agent to draw (the use-visuals skill). The frame is a starting point, not content, so v01 stays in the running.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ModuleServer } from '#studio/module';
import { createResourceId } from '#studio/files';
import { FAMILIES } from './families.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { withDeclared } from './declaration.ts';
import { FEATURED_FILE, FEATURED_LIMITS, isFeaturedLink, type FeaturedEntry, type FeaturedFile } from './featured.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const ID = /^[a-z][a-z0-9-]*$/;
const STUDIO_ID = /^[a-z0-9]{16}$/;
const MAX_DIRECTION = 2000;
const VERSION = /^v\d{2,}\.tsx$/;

class RouteError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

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

function createProject(me: string | null, meId: string | null | undefined, body: unknown) {
  if (!me || !meId) throw new RouteError('Set yourself up as a contributor first.', 403);
  const request = (body ?? {}) as { title?: unknown; line?: unknown; systemId?: unknown };
  const title = typeof request.title === 'string' ? request.title.trim() : '';
  const line = typeof request.line === 'string' ? request.line.trim() : '';
  const systemId = request.systemId === null ? null : typeof request.systemId === 'string' ? request.systemId : undefined;
  if (!title || title.length > MAX_TITLE) throw new RouteError(`Give the project a name, up to ${MAX_TITLE} characters.`);
  if (line.length > MAX_LINE) throw new RouteError(`Keep its line to ${MAX_LINE} characters.`);
  if (systemId === undefined || (systemId !== null && !STUDIO_ID.test(systemId))) throw new RouteError('Choose a system.');
  const base = slugOf(title);
  if (!ID.test(base)) throw new RouteError('Give the project a name with letters in it.');
  const sectionDir = path.join(root, 'src', 'visuals');
  let id = base;
  for (let n = 2; fs.existsSync(path.join(sectionDir, id)); n++) id = `${base}-${n}`;
  const dir = path.join(sectionDir, id);
  const meta = {
    formatVersion: 1,
    studioId: createResourceId(),
    title,
    line,
    created: new Date().toISOString().slice(0, 10),
    ownerContributorId: meId,
    systemId,
    maintainers: [me],
  };
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  return { project: id, studioId: meta.studioId };
}

// A visual's name is its folder's, so it fits a navigation row after its family's word.
const NAME_MAX = 40;

// The project's meta.json, for a route its maintainers may use.
function maintained(me: string | null, project: unknown) {
  if (typeof project !== 'string' || !ID.test(project)) throw new RouteError('Unknown project.');
  const dir = path.join(root, 'src', 'visuals', project);
  let meta: { maintainers?: unknown };
  try {
    meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  } catch {
    throw new RouteError('This project no longer exists.', 404);
  }
  if (!me || !Array.isArray(meta.maintainers) || !meta.maintainers.includes(me))
    throw new RouteError('Only this project’s maintainers can change it.', 403);
  return dir;
}

function createVisual(me: string | null, body: unknown) {
  const request = (body ?? {}) as { project?: unknown; name?: unknown; family?: unknown; format?: unknown };
  const dir = maintained(me, request.project);
  const name = typeof request.name === 'string' ? request.name.trim() : '';
  if (!name || name.length > NAME_MAX) throw new RouteError(`Give it a short name, up to ${NAME_MAX} characters.`);
  const family = FAMILIES.find(f => f.id === request.family);
  if (!family) throw new RouteError('Choose what kind of visual it is.');
  const format = request.format as FormatId;
  if (!(format in FORMATS) || !family.formats.includes(format)) throw new RouteError(`Choose a format the ${family.label.toLowerCase()} family uses.`);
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
  fs.mkdirSync(path.join(dir, folder));
  fs.writeFileSync(path.join(dir, folder, 'v01.tsx'), view);
  return { visual: `${request.project}/${folder}`, version: studioId, path: `${folder}/v01.tsx` };
}

// Every version file in a project, by the permanent id at the top of each, with the folder (its visual) it's in.
function versionsIn(dir: string, folder = ''): { id: string; file: string; folder: string }[] {
  return fs.readdirSync(path.join(dir, folder), { withFileTypes: true }).flatMap(entry => {
    const at = folder ? `${folder}/${entry.name}` : entry.name;
    if (entry.isDirectory() && !entry.name.startsWith('.')) return versionsIn(dir, at);
    if (!folder || !entry.isFile() || !VERSION.test(entry.name)) return [];
    const file = path.join(dir, at);
    const id = /@studio-id ([a-z0-9]+)/.exec(fs.readFileSync(file, 'utf8').slice(0, 200))?.[1];
    return id ? [{ id, file, folder }] : [];
  });
}

const STATUS_OF = { selected: 'selected', rejected: 'rejected', exploring: undefined } as const;
const declaredStatus = (source: string) => /\bstatus\s*:\s*['"]selected['"]/.test(source);

function changeRecord(me: string | null, body: unknown) {
  const request = (body ?? {}) as { project?: unknown; version?: unknown; status?: unknown; direction?: unknown };
  const { version, status, direction } = request;
  const dir = maintained(me, request.project);
  if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
  if (status !== undefined && !(typeof status === 'string' && status in STATUS_OF)) throw new RouteError('Unknown status.');
  if (direction !== undefined && (typeof direction !== 'string' || direction.length > MAX_DIRECTION))
    throw new RouteError('Invalid direction.');
  const all = versionsIn(dir);
  const target = all.find(v => v.id === version);
  if (!target) throw new RouteError('This version no longer exists.', 404);
  const change = (file: string, edit: (source: string) => string) => {
    const source = fs.readFileSync(file, 'utf8');
    const next = edit(source);
    if (next !== source) fs.writeFileSync(file, next);
  };
  // Picking this one puts the visual's previous pick back in the running.
  if (status === 'selected')
    for (const other of all)
      if (other.folder === target.folder && other.id !== version && declaredStatus(fs.readFileSync(other.file, 'utf8')))
        change(other.file, source => withDeclared(source, 'status', undefined));
  change(target.file, source => {
    let next = source;
    if (status !== undefined) next = withDeclared(next, 'status', STATUS_OF[status as keyof typeof STATUS_OF]);
    if (direction !== undefined) next = withDeclared(next, 'direction', (direction as string).trim() || undefined);
    return next;
  });
  return { ok: true };
}

// Which visual a version is in, across every project: <project>/<folder>, or null for no version.
function visualOf(version: string) {
  const sectionDir = path.join(root, 'src', 'visuals');
  for (const entry of fs.readdirSync(sectionDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !ID.test(entry.name)) continue;
    const found = versionsIn(path.join(sectionDir, entry.name)).find(v => v.id === version);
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

function changeFeatured(role: string | null | undefined, body: unknown) {
  if (role !== 'admin') throw new RouteError('Only this studio’s Admins choose what its front page features.', 403);
  const request = (body ?? {}) as { op?: unknown; version?: unknown; by?: unknown; words?: unknown };
  const { op, version, by } = request;
  if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
  if (op !== 'add' && op !== 'remove' && op !== 'move' && op !== 'edit') throw new RouteError('Unknown change.');
  const visual = visualOf(version);
  if (!visual) throw new RouteError('This version no longer exists.', 404);
  const file = path.join(root, 'src', 'visuals', FEATURED_FILE);
  const list: FeaturedFile = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { formatVersion: 1, featured: [] };
  if (list.formatVersion !== 1 || !Array.isArray(list.featured)) throw new RouteError(`${FEATURED_FILE} can’t be read.`);
  const at = list.featured.findIndex(entry => visualOf(entry.visual) === visual);
  if (op === 'add') {
    if (at >= 0) return { ok: true };
    list.featured.push({ visual: version });
  } else if (op === 'remove') {
    if (at < 0) return { ok: true };
    list.featured.splice(at, 1);
  } else if (op === 'edit') {
    if (at < 0) throw new RouteError('This visual isn’t featured.', 404);
    list.featured[at] = withWords(list.featured[at]!, request.words);
  } else {
    if (at < 0) throw new RouteError('This visual isn’t featured.', 404);
    if (by !== -1 && by !== 1) throw new RouteError('Move it by one place.');
    const to = at + by;
    if (to < 0 || to >= list.featured.length) return { ok: true };
    const [moved] = list.featured.splice(at, 1);
    list.featured.splice(to, 0, moved!);
  }
  fs.writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
  return { ok: true };
}

const answer = (run: () => object, fallback: string) => {
  try {
    return { body: run() };
  } catch (error) {
    return {
      status: error instanceof RouteError ? error.status : 400,
      body: { error: error instanceof Error ? error.message : fallback },
    };
  }
};

export default {
  create: ({ me, meId, body }) => answer(() => createProject(me, meId, body), 'Couldn’t start this project.'),
  'create-visual': ({ me, body }) => answer(() => createVisual(me, body), 'Couldn’t add this visual.'),
  record: ({ me, body }) => answer(() => changeRecord(me, body), 'Couldn’t change this version.'),
  featured: ({ role, body }) => answer(() => changeFeatured(role, body), 'Couldn’t change the front page.'),
} satisfies ModuleServer;
