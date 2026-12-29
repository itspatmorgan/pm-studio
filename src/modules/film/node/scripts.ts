import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { laidOut } from '../timeline.ts';

/** A take's script and those of its own files it's built from, here or in another film, so a change to any of them counts. */
export function scriptsOf(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file) || !fs.existsSync(file)) return [...seen];
  seen.add(file);
  for (const [, from] of fs.readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+\.ts)'/g)) scriptsOf(path.join(path.dirname(file), from), seen);
  return [...seen];
}

/** A fingerprint of a take's script and what it's built from. Dates won't do: switching branches changes them and nothing else. */
export const takeHash = (file: string) => scriptsOf(file).reduce((hash, f) => hash.update(fs.readFileSync(f)).update('\0'), createHash('sha256')).digest('hex').slice(0, 20);

/** An edit, with every time it leaves out worked out. */
export const readEdit = (file: string) => laidOut(fs.readFileSync(file, 'utf8'));
