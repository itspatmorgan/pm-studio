// A disposable copy of this studio for a test that needs a whole one: its platform, modules and systems, without the
// prototypes in it. Those are the work of whoever uses the studio. They're checked by its own build, and carrying them here
// would make these tests slower, and able to fail, with every prototype made. A test writes the ones it's about.
import fs from 'node:fs';
import path from 'node:path';
import { linkSystemDependencies } from './workspace-dependencies.js';

const LEFT = new Set(['node_modules', 'dist', '.git']);

export function copyStudio(from, to) {
  const prototypes = path.join(from, 'src', 'prototypes');
  fs.cpSync(from, to, {
    recursive: true,
    filter: file => !LEFT.has(path.basename(file)) && path.dirname(file) !== prototypes,
  });
  // The packages are this studio's. What its type check found last (.tmp) is not shared: the copy's files have other paths,
  // so each would undo the other's.
  const packages = path.join(from, 'node_modules');
  fs.mkdirSync(path.join(to, 'node_modules'));
  for (const name of fs.readdirSync(packages))
    if (name !== '.tmp') fs.symlinkSync(path.join(packages, name), path.join(to, 'node_modules', name));
  linkSystemDependencies(from, to);
}
