import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { type Dials, parseDials, withDials } from '../dials.ts';
import { laidOut } from '../timeline.ts';

/** A take's script and those of its own files it's built from, here or in another video, so a change to any of them counts. */
export function scriptsOf(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file) || !fs.existsSync(file)) return [...seen];
  seen.add(file);
  for (const [, from] of fs.readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+\.ts)'/g)) scriptsOf(path.join(path.dirname(file), from), seen);
  return [...seen];
}

/** A fingerprint of a take's script and what it's built from. Dates won't do: switching branches changes them and nothing else. */
export const takeHash = (file: string) => scriptsOf(file).reduce((hash, f) => hash.update(fs.readFileSync(f)).update('\0'), createHash('sha256')).digest('hex').slice(0, 20);

/** What can be set by hand in an edit (dials.ts), if anything can. */
export function dialsOf(file: string): Dials | undefined {
  const dials = path.join(path.dirname(file), 'dials.json');
  return fs.existsSync(dials) ? parseDials(fs.readFileSync(dials, 'utf8')) : undefined;
}

/** An edit as it's set, with every time it leaves out worked out. `dials` are tried in place of its own. */
export function readEdit(file: string, dials = dialsOf(file)) {
  const html = fs.readFileSync(file, 'utf8');
  return laidOut(dials ? withDials(html, dials) : html);
}
