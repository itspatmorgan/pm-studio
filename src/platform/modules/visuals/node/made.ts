// The files another module makes of a version (its exports.ts, ModuleExports), such as a recording's video: which module
// makes them, if any does. The build, the routes and the drawing all ask here, so they agree.
import fs from 'node:fs';
import path from 'node:path';
import type { ExportedFile, ExportOffer, ModuleExports } from '#studio/module';
import { moduleExports } from '../../../node/lib/module-exports.js';

export type Maker = {
  file: ExportedFile;
  offer: ExportOffer;
  module: ModuleExports;
};

/** The files of a prototype that aren't visuals and that a module exports, by the permanent ID each has in its source. */
export function madeFiles(
  root: string,
  prototype: string,
  ids: readonly string[],
): Map<string, { path: string; offer: ExportOffer }> {
  const found = new Map<string, { path: string; offer: ExportOffer }>();
  const walk = (folder: string) => {
    for (const entry of fs.readdirSync(path.join(root, prototype, folder), { withFileTypes: true })) {
      if (found.size === ids.length) return;
      if (/^[_.]|^hosted-media$/.test(entry.name)) continue;
      const at = folder ? `${folder}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(at);
      else if (entry.isFile()) {
        const source = fs.readFileSync(path.join(root, prototype, at), 'utf8');
        const id = ids.find(each => source.includes(each));
        const offer = id && makerOf(root, `${prototype}/${at}`, source)?.offer;
        if (id && offer) found.set(id, { path: at, offer });
      }
    }
  };
  if (ids.length) walk('');
  return found;
}

/** The module that exports this version, or null when a picture of its view is what's exported. `file` is its path in the
 * repository. */
export function makerOf(
  root: string,
  file: string,
  source = fs.readFileSync(path.join(root, file), 'utf8'),
): Maker | null {
  const asked = { root, file, source };
  for (const [, module] of moduleExports()) {
    const offer = module.offers(asked);
    if (offer) return { file: asked, offer, module };
  }
  return null;
}
