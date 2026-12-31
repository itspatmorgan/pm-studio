// What uses each hosted file, for a prototype's Media page: every file in src/, besides the platform's, that names it, loads the folder it's in, or
// matches it with a pattern, followed up through what imports that file to something a person knows by name, such as a view.
// It reads text rather than running code, so it can say a file is used when it isn't, and never the other way: a folder
// that's loaded whole, or by a name worked out as it runs, uses everything in it.
import fs from 'node:fs';
import path from 'node:path';
import { FOLDER } from './media.ts';

const TEXT = /\.(?:[cm]?[jt]sx?|json|md|mdx|css|html|excalidraw|otio|mmd)$/;
const CODE = /\.[cm]?[jt]sx?$/;
// A path that goes into a hosted-media folder, as far as it's written out. `${` starts what's worked out as it runs.
const NAMED = /[^\s'"`()<>=,;]*hosted-media(?:\/(?:\$(?!\{)|[^\s'"`()<>,;$])*)?(\$\{)?/g;
const IMPORTED = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"\n]+)['"]/g;

export type Use = {
  /** The file that uses it, by its repository path. */
  by: string;
  /** Whether it loads the whole folder, or by a pattern, rather than naming this file. */
  whole: boolean;
  /** A document that only says something of the folder this is in. */
  mentions?: true;
};

type Naming = { by: string; at: string; whole: boolean; matches(name: string): boolean };
type Read = { mtimeMs: number; size: number; named: Naming[]; imports: string[] };

const slashes = (at: string) => at.split(path.sep).join('/');
// Read again only when it changes, since a page asks each time it opens.
const known = new Map<string, Read>();

/** Every file in a folder that can name another, besides what hosted-media/ holds. */
function* textIn(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === FOLDER || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* textIn(full);
    else if (TEXT.test(entry.name)) yield full;
  }
}

/** Where a path written in a file leads: beside it, from src/, or in its own prototype. */
function placesOf(root: string, by: string, written: string): string[] {
  const src = path.join(root, 'src');
  if (written.startsWith('@/')) return [path.join(src, written.slice(2))];
  if (written.startsWith('.')) return [path.resolve(path.dirname(by), written)];
  if (/^\/?src\//.test(written)) return [path.join(root, written)];
  if (written.startsWith('/')) return [path.join(src, written), path.join(root, 'public', written)];
  const prototype = /^.*?[\\/]prototypes[\\/][^\\/]+[\\/][^\\/]+/.exec(by)?.[0];
  return [
    path.resolve(path.dirname(by), written),
    ...(prototype ? [path.join(prototype, written)] : []),
    path.join(src, written),
  ];
}

function read(root: string, file: string): Read {
  const { mtimeMs, size } = fs.statSync(file);
  const had = known.get(file);
  if (had?.mtimeMs === mtimeMs && had.size === size) return had;
  const source = fs.readFileSync(file, 'utf8');
  const named: Naming[] = [];
  if (source.includes(FOLDER))
    for (const [text, runs] of source.matchAll(NAMED)) {
      const written = (runs ? text.slice(0, -2) : text).replace(/[?#].*$/, '').replace(/[.:\]}]+$/, '');
      const pattern = /[*{[]/.test(written);
      for (const at of placesOf(root, file, written)) {
        // As far as the folder, or into it with the rest worked out as it runs.
        const whole = pattern || Boolean(runs) || /\/$|hosted-media$/.test(written) || !path.extname(at);
        const matches = pattern
          ? (name: string) => path.matchesGlob(name, at)
          : runs
            ? (name: string) => name.startsWith(written.endsWith('/') ? `${at}${path.sep}` : at)
            : (name: string) => name === at || name.startsWith(`${at}${path.sep}`);
        named.push({ by: file, at, whole, matches });
      }
    }
  const imports = CODE.test(file)
    ? [...source.matchAll(IMPORTED)].flatMap(([, to]) =>
        /^(?:\.|@\/)/.test(to!) ? placesOf(root, file, to!.split('?')[0]!) : [],
      )
    : [];
  const now = { mtimeMs, size, named, imports };
  known.set(file, now);
  return now;
}

const ENDINGS = ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx'];

/** Whether a person knows this file by name: something in a prototype's navigation, or a design system's part. */
const isShown = (root: string, file: string) => {
  const parts = slashes(path.relative(path.join(root, 'src'), file)).split('/');
  if (parts[0] === 'systems') return /\.(?:tsx|css)$/.test(file);
  return (
    parts[0] === 'prototypes' &&
    !parts.slice(3).some(part => part.startsWith('_')) &&
    !/(?:\.(?:ts|js|css|json)|\.test\.\w+)$/.test(file)
  );
};

/** What uses each of these files (absolute paths), by file. */
export function usesOf(root: string, files: readonly string[]): Map<string, Use[]> {
  const src = path.join(root, 'src');
  // The platform's own code says "hosted-media" of every prototype and uses none's.
  const all = fs.readdirSync(src).flatMap(name => {
    const dir = path.join(src, name);
    return name !== 'platform' && fs.statSync(dir).isDirectory() ? [...textIn(dir)] : [];
  });
  const texts = new Set(all);
  const reads = all.map(file => [file, read(root, file)] as const);
  const importers = new Map<string, string[]>();
  for (const [file, { imports }] of reads)
    for (const to of imports) {
      const at = ENDINGS.map(ending => to + ending).find(each => texts.has(each));
      if (at) importers.set(at, [...(importers.get(at) ?? []), file]);
    }
  const shown = new Map<string, string[]>();
  /** What a person would call the user of a file: itself, or what it's part of. */
  const asKnown = (file: string) => {
    if (shown.has(file)) return shown.get(file)!;
    const seen = new Set([file]);
    const found: string[] = [];
    const queue = [file];
    for (let at = queue.shift(); at; at = queue.shift()) {
      if (isShown(root, at)) found.push(at);
      else for (const next of importers.get(at) ?? []) if (!seen.has(next)) queue.push((seen.add(next), next));
    }
    shown.set(file, found.length ? found : [file]);
    return shown.get(file)!;
  };
  const namings = reads.flatMap(([, { named }]) => named);
  return new Map(
    files.map(file => {
      const uses = new Map<string, boolean>();
      for (const { by, whole, matches } of namings)
        if (matches(file)) for (const each of asKnown(by)) uses.set(each, (uses.get(each) ?? true) && whole);
      return [
        file,
        [...uses]
          .map(([by, whole]) => ({
            by: slashes(path.relative(root, by)),
            whole,
            ...(whole && by.endsWith('.md') && { mentions: true as const }),
          }))
          .sort((a, b) => Number(a.whole) - Number(b.whole) || a.by.localeCompare(b.by)),
      ];
    }),
  );
}
