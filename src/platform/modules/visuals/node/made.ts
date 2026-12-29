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
