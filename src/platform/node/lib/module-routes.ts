// Runs one of a module's routes (core/modules/routes.ts): checks who may call it, checks its input, finds the item it
// names, and hands it the module's section files with the section's authority. The dev server calls every module
// route through here (vite-files-plugin.js), and a module's tests call it the same way, with a made-up asker and a
// temporary folder for the repository (#studio/server).
//
// The authority is the one CI checks (check-scope.js): a file at the top of a section that the module owns
// (section.owns) is the Admins'; a file inside an item is its maintainers', as its meta.json says before the change;
// and a contributor may start a new item by writing its meta.json with themself as a maintainer.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { canonicalDirectory } from './safe-paths.js';
import { parseMaintainers } from '../../core/permissions.ts';
import {
  RouteError,
  type ModuleRoutes,
  type RouteAsker,
  type RouteContent,
  type RouteItem,
} from '../../core/modules/routes.ts';

/** The part of a module's section declaration routes use. */
export type RouteSection = { folder: string; owns?: readonly string[] };

export type RouteCall = {
  /** The repository's root folder. */
  root: string;
  asker: RouteAsker;
  body: unknown;
  /** The module's section, for a module with a section folder. */
  section?: RouteSection | null;
};

export type RouteAnswer = { status: number; body: object };

const ITEM_FOLDER = /^[a-z0-9][a-z0-9-]*$/;
const STUDIO_ID = /^[a-z0-9]{16}$/;

const readJson = (file: string): Record<string, unknown> | null => {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
};

// The section's items, each folder with its meta.json.
function itemsIn(dir: string): { folder: string; meta: Record<string, unknown> }[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap(entry => {
    if (!entry.isDirectory() || !ITEM_FOLDER.test(entry.name)) return [];
    const meta = readJson(path.join(dir, entry.name, 'meta.json'));
    return meta ? [{ folder: entry.name, meta }] : [];
  });
}

/** A section item by its permanent ID, or null. */
export function findItem(sectionDir: string, id: string): RouteItem | null {
  if (!STUDIO_ID.test(id)) return null;
  const found = itemsIn(sectionDir).find(item => item.meta.studioId === id);
  return found ? { id, folder: found.folder, meta: found.meta } : null;
}

const maintainersOf = (meta: Record<string, unknown> | null) => parseMaintainers(meta?.maintainers) ?? [];

function atomicWrite(file: string, text: string) {
  const temporary = `${file}.studio-${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temporary, text, { flag: 'wx' });
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

// The section's files, for one request by `asker`.
function sectionContent(root: string, section: RouteSection, asker: RouteAsker): RouteContent {
  const dir = path.join(root, section.folder);
  const owns = new Set(section.owns ?? []);
  // Each item's maintainers as they were when this request first touched it, so a change can't grant itself.
  const before = new Map<string, readonly string[] | null>();
  const maintainersBefore = (folder: string) => {
    if (!before.has(folder)) {
      const meta = readJson(path.join(dir, folder, 'meta.json'));
      before.set(folder, meta ? maintainersOf(meta) : null);
    }
    return before.get(folder)!;
  };
  // Items this request started, by writing their meta.json.
  const started = new Set<string>();

  // The file's absolute path, for a path inside the section with no way out of it.
  const resolve = (file: string) => {
    const parts = typeof file === 'string' ? file.split('/') : [];
    if (!parts.length || parts.some(part => !part || part === '.' || part === '..' || part.includes('\\')))
      throw new RouteError(`“${file}” isn’t a file in this section.`);
    return { parts, absolute: path.join(dir, ...parts) };
  };

  const mayWrite = (parts: string[], text: string) => {
    if (parts.length === 1) {
      if (!owns.has(parts[0]!)) throw new RouteError(`${parts[0]} isn’t a file this module owns (section.owns).`, 403);
      if (asker.role !== 'admin') throw new RouteError(`Only this studio’s Admins can change ${parts[0]}.`, 403);
      return;
    }
    const folder = parts[0]!;
    // A folder the module owns (section.owns, like "families/"): its files are the Admins', one level deep.
    if (owns.has(`${folder}/`)) {
      if (parts.length !== 2) throw new RouteError(`Keep ${folder}/ to one level of files.`);
      if (asker.role !== 'admin') throw new RouteError(`Only this studio’s Admins can change ${folder}/.`, 403);
      return;
    }
    if (!ITEM_FOLDER.test(folder)) throw new RouteError(`“${folder}” isn’t an item’s folder.`);
    if (started.has(folder)) return;
    const maintainers = maintainersBefore(folder);
    if (maintainers) {
      if (!asker.key || !maintainers.includes(asker.key))
        throw new RouteError('Only this item’s maintainers can change it.', 403);
      return;
    }
    // A new item: started by writing its meta.json, listing whoever starts it as a maintainer.
    if (fs.existsSync(path.join(dir, folder)))
      throw new RouteError(`${folder} isn’t an item this route can change.`, 403);
    if (!asker.key || !asker.role) throw new RouteError('Set yourself up as a contributor first.', 403);
    if (parts.length !== 2 || parts[1] !== 'meta.json') throw new RouteError(`Start ${folder} with its meta.json.`);
    let meta: unknown;
    try {
      meta = JSON.parse(text);
    } catch {
      throw new RouteError(`${folder}/meta.json isn’t JSON.`);
    }
    if (!maintainersOf(meta as Record<string, unknown>).includes(asker.key))
      throw new RouteError(`List yourself as a maintainer of ${folder}.`, 403);
    started.add(folder);
  };

  const read = (file: string) => {
    const { absolute } = resolve(file);
    try {
      if (fs.lstatSync(absolute).isSymbolicLink()) return undefined;
      return fs.readFileSync(absolute, 'utf8');
    } catch {
      return undefined;
    }
  };

  const write = (file: string, text: string) => {
    if (typeof text !== 'string') throw new RouteError(`Write text to ${file}.`);
    const { parts, absolute } = resolve(file);
    mayWrite(parts, text);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    // Every folder on the way is a real folder inside the section, and the file isn't a link out of it.
    if (!canonicalDirectory(path.dirname(absolute), dir))
      throw new RouteError(`${file} isn’t inside this section.`, 403);
    if (fs.existsSync(absolute) && fs.lstatSync(absolute).isSymbolicLink())
      throw new RouteError(`${file} isn’t inside this section.`, 403);
    atomicWrite(absolute, text);
  };

  return {
    dir,
    read,
    write,
    update(file, change) {
      const current = read(file);
      const next = change(current);
      if (next !== current) write(file, next);
    },
    updateJson(file, change) {
      const current = read(file);
      let value: unknown;
      if (current !== undefined) {
        try {
          value = JSON.parse(current);
        } catch {
          throw new RouteError(`${file} can’t be read.`);
        }
      }
      const next = `${JSON.stringify(change(value as never), null, 2)}\n`;
      if (next !== current) write(file, next);
    },
  };
}

function permitted(allow: string, asker: RouteAsker) {
  if (allow === 'anyone') return;
  if (!asker.key || !asker.role) throw new RouteError('Set yourself up as a contributor first.', 403);
  if (allow === 'admin' && asker.role !== 'admin') throw new RouteError('Only this studio’s Admins can do this.', 403);
}

/** Runs `name` from a module's routes for one request, and answers with a status and a JSON body. */
export async function callRoute(routes: ModuleRoutes, name: string, call: RouteCall): Promise<RouteAnswer> {
  const route = Object.hasOwn(routes, name) ? routes[name] : undefined;
  if (!route) return { status: 404, body: { error: `No route ${name}.` } };
  try {
    permitted(route.allow, call.asker);
    const input = route.input(call.body);
    const content = call.section ? sectionContent(call.root, call.section, call.asker) : null;
    let item: RouteItem | null = null;
    if (route.item) {
      if (!content) throw new RouteError('This module has no section of items.', 500);
      item = findItem(content.dir, route.item(input));
      if (!item) throw new RouteError('This item no longer exists.', 404);
      if (route.allow === 'item-maintainer' && !(call.asker.key && maintainersOf(item.meta).includes(call.asker.key)))
        throw new RouteError('Only this item’s maintainers can change it.', 403);
    } else if (route.allow === 'item-maintainer') throw new RouteError('An item-maintainer route names its item.', 500);
    const body = await route.run({ input, asker: call.asker, item, content, root: call.root });
    return { status: 200, body };
  } catch (error) {
    // Read by shape, not class: a route loaded through Vite has its own copy of RouteError.
    const fields = (error && typeof error === 'object' ? error : {}) as { status?: unknown; detail?: unknown };
    const status = typeof fields.status === 'number' ? fields.status : 400;
    const detail =
      fields.detail && typeof fields.detail === 'object' && !Array.isArray(fields.detail)
        ? (fields.detail as Record<string, unknown>)
        : {};
    return { status, body: { ...detail, error: error instanceof Error ? error.message : 'Couldn’t do this.' } };
  }
}
