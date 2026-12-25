// A film's files. While one is being made they're on this computer only, in films/<film>/renders/, which Git ignores; any
// tool can put them there. Saved to the cloud, they're kept with the prototype's exports (saved.ts). Either way a page asks
// for the same address, /films/<film>/<file>, and vite.ts answers: with this computer's cut, or the saved one.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { prototypeIds, prototypePath } from './prototypes.ts';
import { EXPORTS_FILE, FILM_ADDRESS, SAVED_DIR, type SavedFile } from '../saved.ts';

const FILMS = path.resolve('films');

/** The file in films/ an address names, whether or not it's there. */
export const localPath = (address: string) => {
  const [, film, file] = /^\/films\/([\w-]+)\/([\w-]+\.\w+)$/.exec(address) ?? [];
  return film && file ? path.join(FILMS, film, 'renders', file) : null;
};

/** A film as it's saved: one file. A storyboard takes its pictures in with it. Null when it isn't on this computer. */
export function localFilm(address: string): Buffer | null {
  const file = FILM_ADDRESS.test(address) ? localPath(address) : null;
  if (!file || !fs.existsSync(file)) return null;
  const data = fs.readFileSync(file);
  if (!address.endsWith('.json')) return data;
  const board = JSON.parse(data.toString('utf8')) as { shots: { picture: string }[] };
  for (const shot of board.shots)
    shot.picture = `data:image/jpeg;base64,${fs.readFileSync(path.join(path.dirname(file), path.basename(shot.picture))).toString('base64')}`;
  return Buffer.from(JSON.stringify(board));
}

const hash = (data: Buffer) => crypto.createHash('sha256').update(data).digest('hex');
const known = new Map<string, { changed: number; print: string }>();

/** A film's fingerprint: what a saved copy is compared with to tell whether it has been made again since. */
export function filmPrint(address: string): string | null {
  const file = localPath(address);
  const changed = file && fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  if (!changed) return null;
  if (known.get(address)?.changed !== changed) {
    const data = localFilm(address);
    if (!data) return null;
    known.set(address, { changed, print: hash(data) });
  }
  return known.get(address)!.print;
}
export const printOf = hash;

/** The newest saved copy of an address in any prototype, if it's on this computer. */
export function savedFilm(root: string, address: string): string | null {
  let newest: { file: string; saved: string } | null = null;
  for (const prototype of prototypeIds(root)) {
    const record = path.join(prototypePath(root, prototype), EXPORTS_FILE);
    if (!fs.existsSync(record)) continue;
    for (const entry of (JSON.parse(fs.readFileSync(record, 'utf8')) as SavedFile).exports) {
      if (entry.film !== address || (newest && newest.saved >= entry.saved)) continue;
      const file = path.join(prototypePath(root, prototype), SAVED_DIR, entry.file);
      if (fs.existsSync(file)) newest = { file, saved: entry.saved };
    }
  }
  return newest?.file ?? null;
}
