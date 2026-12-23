import fs from 'node:fs';
import path from 'node:path';
import { TEAM_SYSTEMS_ROOT } from '../../../core/roots.ts';
import { inside } from '../imports.js';

// Disposable source clones share installed packages without mutating the host install. A system's own packages are links
// to folders in the system, so the clone links those to its own copies: the host's would be outside the clone.
export function linkSystemDependencies(from, to) {
  const systems = path.join(from, TEAM_SYSTEMS_ROOT);
  for (const id of fs.readdirSync(systems)) {
    const system = path.join(systems, id);
    const clone = path.join(to, TEAM_SYSTEMS_ROOT, id);
    const source = path.join(system, 'node_modules');
    const destination = path.join(clone, 'node_modules');
    if (!fs.existsSync(source) || !fs.existsSync(clone) || fs.existsSync(destination)) continue;
    const link = (entry, target) => {
      const real = fs.realpathSync(entry);
      const own = inside(real, fs.realpathSync(system)) && !real.split(path.sep).includes('node_modules');
      fs.symlinkSync(own ? path.join(clone, path.relative(fs.realpathSync(system), real)) : real, target);
    };
    fs.mkdirSync(destination);
    for (const name of fs.readdirSync(source)) {
      if (name.startsWith('.')) continue;
      if (!name.startsWith('@')) {
        link(path.join(source, name), path.join(destination, name));
        continue;
      }
      fs.mkdirSync(path.join(destination, name));
      for (const scoped of fs.readdirSync(path.join(source, name)))
        link(path.join(source, name, scoped), path.join(destination, name, scoped));
    }
  }
}
