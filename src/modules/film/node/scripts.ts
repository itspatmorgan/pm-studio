import fs from 'node:fs';
import path from 'node:path';

/** A take's script and those of its own files it's built from, here or in another film, so a change to any of them counts. */
export function scriptsOf(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file) || !fs.existsSync(file)) return [...seen];
  seen.add(file);
  for (const [, from] of fs.readFileSync(file, 'utf8').matchAll(/from '(\.\.?\/[^']+\.ts)'/g)) scriptsOf(path.join(path.dirname(file), from), seen);
  return [...seen];
}
