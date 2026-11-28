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
// _iterations.json and context.md. The folder is named from the name, and a taken name gets a number. Visuals come
// after, one by one.
//
// create-visual: adds a visual to a project, for its maintainers. It takes a name, a sentence, a family and a format that
// family uses, adds the visual to meta.json's "visuals" in the last place, and writes <visual>/v01.tsx: an empty frame at
// that format with its permanent identity, for an agent to draw (the use-visuals skill). The frame is a starting point,
// not content, so v01 stays in the running until it's drawn and picked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ModuleServer } from '#studio/module';
import { createResourceId } from '#studio/files';
import { FAMILIES } from './families.ts';
import { FORMATS, type FormatId } from './lib/formats.ts';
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

// A project's context document (context.md): what every visual in it draws from, read by an agent before it makes or
// changes one. New project writes it with its identity; its sections are headings to fill, with nothing assumed.
export const contextDocument = (studioId: string, title: string) => `---
studioId: ${studioId}
title: Context
---

What every visual in ${title} draws from. An agent reads this before it makes or changes a visual, so write here what
you'd otherwise explain in each session.

## What it's for

## Who sees it

## The message

## Product and sources

The real screens, components and words to use, and where they are.

## Voice and style

## Avoid
`;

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
    visuals: [],
  };
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  fs.writeFileSync(path.join(dir, '_iterations.json'), `${JSON.stringify({ formatVersion: 1, versions: {} }, null, 2)}\n`);
  fs.writeFileSync(path.join(dir, 'context.md'), contextDocument(createResourceId(), title));
  return { project: id, studioId: meta.studioId };
}

const NAME_MAX = 24;
const MAX_SENTENCE = 160;

// meta.json with one more visual at the end of its "visuals", written into the file as it is, so the rest of its
// formatting (an agent's or a formatter's) stays as it was.
function withVisual(source: string, entry: { studioId: string; id: string; name: string; title: string; family: string }) {
  const at = source.indexOf('"visuals"');
  const open = at < 0 ? -1 : source.indexOf('[', at);
  if (open < 0) throw new RouteError('This project’s meta.json has no "visuals" list.');
  let depth = 0;
  let close = -1;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '[') depth++;
    else if (source[i] === ']' && --depth === 0) {
      close = i;
      break;
    }
  }
  if (close < 0) throw new RouteError('This project’s meta.json can’t be read.');
  const lineStart = source.lastIndexOf('\n', at) + 1;
  const indent = source.slice(lineStart, at).match(/^\s*/)?.[0] ?? '  ';
  const inner = indent + '  ';
  const item = JSON.stringify(entry, null, 2).split('\n').map(line => inner + line).join('\n');
  const empty = source.slice(open + 1, close).trim() === '';
  const next = empty
    ? `${source.slice(0, open + 1)}\n${item}\n${indent}]${source.slice(close + 1)}`
    : `${source.slice(0, close).trimEnd()},\n${item}\n${indent}]${source.slice(close + 1)}`;
  JSON.parse(next);
  return next;
}

function createVisual(me: string | null, body: unknown) {
  if (!me) throw new RouteError('Set yourself up as a contributor first.', 403);
  const request = (body ?? {}) as { project?: unknown; name?: unknown; title?: unknown; family?: unknown; format?: unknown };
  const project = typeof request.project === 'string' ? request.project : '';
  const name = typeof request.name === 'string' ? request.name.trim() : '';
  const title = typeof request.title === 'string' ? request.title.trim() : '';
  if (!ID.test(project)) throw new RouteError('Unknown project.');
  if (!name || name.length > NAME_MAX) throw new RouteError(`Give it a short name, up to ${NAME_MAX} characters.`);
  if (title.length > MAX_SENTENCE) throw new RouteError(`Keep its sentence to ${MAX_SENTENCE} characters.`);
  const family = FAMILIES.find(f => f.id === request.family);
  if (!family) throw new RouteError('Choose what kind of visual it is.');
  const format = request.format as FormatId;
  if (!(format in FORMATS) || !family.formats.includes(format)) throw new RouteError(`Choose a format the ${family.label.toLowerCase()} family uses.`);
  const dir = path.join(root, 'src', 'visuals', project);
  const metaFile = path.join(dir, 'meta.json');
  let meta: { maintainers?: unknown; visuals?: unknown };
  try {
    meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  } catch {
    throw new RouteError('This project no longer exists.', 404);
  }
  if (!Array.isArray(meta.maintainers) || !meta.maintainers.includes(me))
    throw new RouteError('Only this project’s maintainers can add visuals.', 403);
  const visuals = Array.isArray(meta.visuals) ? (meta.visuals as { id?: unknown }[]) : [];
  const base = slugOf(name).replace(/^project-/, 'visual-');
  let id = base;
  for (let n = 2; visuals.some(v => v.id === id) || fs.existsSync(path.join(dir, id)); n++) id = `${base}-${n}`;
  const studioId = createResourceId();
  const view = `/** @studio-id ${studioId} */
import { Frame, defineVisual } from '@module/visuals';

// ${title || name}. A new visual, still to draw: compose it at its format with the system's components and the
// product's real screens and words (the use-visuals skill).
export const visual = defineVisual({ format: '${format}' });

export default function Visual() {
  return <Frame format={visual.format}>{null}</Frame>;
}
`;
  fs.mkdirSync(path.join(dir, id));
  fs.writeFileSync(path.join(dir, id, 'v01.tsx'), view);
  const visualId = createResourceId();
  const entry = { studioId: visualId, id, name, title: title || name, family: family.id };
  fs.writeFileSync(metaFile, withVisual(fs.readFileSync(metaFile, 'utf8'), entry));
  return { visual: `${project}/${id}`, studioId: visualId, version: studioId, path: `${id}/v01.tsx` };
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
  'create-visual': ({ me, body }) => answer(() => createVisual(me, body), 'Couldn’t add this visual.'),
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
