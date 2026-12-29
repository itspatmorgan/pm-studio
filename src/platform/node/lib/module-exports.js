// The enabled modules that make exports of their own: each one's exports.ts (default export, ModuleExports in
// src/platform/core/modules/index.ts). Loaded synchronously, like a module's build.ts, since the manifest build asks them.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ENABLED_MODULES, MODULE_DIRS } from './modules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const require = createRequire(import.meta.url);

let loaded;
/** @returns {[string, import('../../core/modules/index.ts').ModuleExports][]} */
export function moduleExports() {
  loaded ??= ENABLED_MODULES.flatMap(m => {
    const file = path.join(ROOT, MODULE_DIRS[m.id], 'exports.ts');
    return fs.existsSync(file) ? [[m.id, require(file).default]] : [];
  });
  return loaded;
}
