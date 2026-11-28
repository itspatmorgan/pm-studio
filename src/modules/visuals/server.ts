// Local routes for the visual page (POST /__studio/visuals/<route>). Dev only, like every module route.
//
// record: changes one version's status or note in a project's _iterations.json. The record is a helper file (its name
// starts with an underscore), which Studio's ordinary save doesn't open, so the module writes it here. It reads the file,
// changes only that version's entry, and writes it back in one step, so a status or note an agent wrote to another
// version a moment earlier is kept. Selecting a version puts its visual's previous selection back in the running, since a
// visual has at most one. Only the project's maintainers (meta.json "maintainers") may change it.
//
// create: starts a project. It takes a name, a line and a system, makes the person asking its owner and maintainer, and
// writes src/visuals/<project>/ with meta.json (every field written out, its visuals an empty list) and an empty
// _iterations.json. The folder is named from the name, and a taken name gets a number. Visuals come after, one by one.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ModuleServer } from '#studio/module';
import { STATUSES, type IterationsRecord, type Status } from './visuals.ts';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const ID = /^[a-z][a-z0-9-]*$/;
const STUDIO_ID = /^[a-z0-9]{16}$/;
const MAX_NOTE = 2000;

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
    title,
    line,
    created: new Date().toISOString().slice(0, 10),
    ownerContributorId: meId,
    systemId,
    maintainers: [me],
    visuals: [],
  };
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  fs.writeFileSync(path.join(dir, '_iterations.json'), `${JSON.stringify({ formatVersion: 1, versions: {} }, null, 2)}\n`);
  return { project: id };
}

function changeRecord(me: string | null, body: unknown) {
  const request = (body ?? {}) as { project?: unknown; version?: unknown; status?: unknown; note?: unknown };
  const { project, version, status, note } = request;
  if (typeof project !== 'string' || !ID.test(project)) throw new RouteError('Unknown project.');
  if (typeof version !== 'string' || !STUDIO_ID.test(version)) throw new RouteError('Unknown version.');
  if (status !== undefined && !STATUSES.includes(status as Status)) throw new RouteError('Unknown status.');
  if (note !== undefined && (typeof note !== 'string' || note.length > MAX_NOTE)) throw new RouteError('Invalid note.');
  const dir = path.join(root, 'src', 'visuals', project);
  let meta: { maintainers?: unknown; visuals?: unknown };
  try {
    meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  } catch {
    throw new RouteError('This project no longer exists.', 404);
  }
  if (!me || !Array.isArray(meta.maintainers) || !meta.maintainers.includes(me))
    throw new RouteError('Only this project’s maintainers can change it.', 403);
  // The version must be one of the project's visuals' files, found by the permanent id at the top of each. Its visual's
  // other versions are the ones a selection takes over from.
  const slugs = (Array.isArray(meta.visuals) ? meta.visuals : []).map((p: { id?: unknown }) => String(p?.id ?? ''));
  const idsIn = (slug: string) => {
    const folder = path.join(dir, slug);
    if (!ID.test(slug) || !fs.existsSync(folder)) return [];
    return fs
      .readdirSync(folder)
      .filter(f => f.endsWith('.tsx'))
      .map(f => /@studio-id ([a-z0-9]+)/.exec(fs.readFileSync(path.join(folder, f), 'utf8').slice(0, 200))?.[1]);
  };
  const siblings = slugs.map(idsIn).find(ids => ids.includes(version));
  if (!siblings) throw new RouteError('This version no longer exists.', 404);
  const file = path.join(dir, '_iterations.json');
  const record: IterationsRecord = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { formatVersion: 1, versions: {} };
  if (status === 'selected')
    for (const [id, entry] of Object.entries(record.versions))
      if (siblings.includes(id) && entry.status === 'selected') entry.status = 'exploring';
  const entry: { status: Status; note?: string } = record.versions[version] ?? { status: 'exploring' };
  if (status !== undefined) entry.status = status as Status;
  if (note !== undefined) {
    const text = (note as string).trim();
    if (text) entry.note = text;
    else delete entry.note;
  }
  record.versions[version] = entry;
  fs.writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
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
  record: ({ me, body }) => {
    try {
      return { body: changeRecord(me, body) };
    } catch (error) {
      return {
        status: error instanceof RouteError ? error.status : 400,
        body: { error: error instanceof Error ? error.message : 'Couldn’t change this version.' },
      };
    }
  },
} satisfies ModuleServer;
