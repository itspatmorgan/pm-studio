// A copy of a studio for a test keeps the platform and its modules, but a team's own content is arbitrary: tests that
// copy the studio own their fixture data. This empties the content folder of every module section of items (one folder
// per item), keeping the folder itself, which a module with items needs. src/prototypes/, grouped by
// person, and src/systems/ are left to each test, with the helpers below.
import fs from 'node:fs';
import path from 'node:path';
import { MODULES, MODULE_DIRS } from '../modules.js';
import { sourceFiles } from '../imports.js';
import { moduleBuilds } from '../module-builds.js';

export function emptySectionContent(dir) {
  for (const module of Object.values(MODULES)) {
    const section = module?.section;
    if (section?.items?.grouping !== 'none' || !section.folder) continue;
    const folder = path.join(dir, section.folder);
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
  }
}

export function emptyPrototypes(dir) {
  const folder = path.join(dir, 'src/prototypes');
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder, { recursive: true });
}

// Files a module keeps outside Git (ModuleBuild.keeps) hold it in place too. Without its manifest beside them, the
// copies are ordinary files, so do this just before turning it off or removing it.
export function releaseKeptFiles(dir, id) {
  for (const [module, build] of moduleBuilds())
    if (module === id && build.keeps)
      for (const file of fs.globSync(`src/**/${build.keeps.folder}/${build.keeps.manifest}`, { cwd: dir }))
        fs.rmSync(path.join(dir, file));
}

// Removes the prototypes that rightly hold a module in place: ones importing an optional library that can't be rewritten
// into plain code on removal (no detach.ts), such as a prototype with functions.
export function removeHoldingPrototypes(dir) {
  const holding = Object.values(MODULES)
    .filter(m => m?.optional && m.lib && !fs.existsSync(path.join(dir, MODULE_DIRS[m.id], 'detach.ts')))
    .map(m => `@module/${m.id}`);
  const prototypes = path.join(dir, 'src/prototypes');
  for (const file of [...sourceFiles(prototypes)]) {
    if (!fs.existsSync(file)) continue;
    const code = fs.readFileSync(file, 'utf8');
    if (!holding.some(library => code.includes(`'${library}'`) || code.includes(`"${library}"`))) continue;
    const [contributor, prototype] = path.relative(prototypes, file).split(path.sep);
    fs.rmSync(path.join(prototypes, contributor, prototype), { recursive: true, force: true });
  }
}
