// A copy of a studio for a test keeps the platform and its modules, but a team's own content is arbitrary: tests that
// copy the studio own their fixture data. This empties the content folder of every module section of items (one folder
// per item, like src/visuals/), keeping the folder itself, which a module with items needs. src/prototypes/, grouped by
// person, and src/systems/ are left to each test.
import fs from 'node:fs';
import path from 'node:path';
import { MODULES } from '../modules.js';

export function emptySectionContent(dir) {
  for (const module of Object.values(MODULES)) {
    const section = module?.section;
    if (section?.items?.grouping !== 'none' || !section.folder) continue;
    const folder = path.join(dir, section.folder);
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
  }
}
