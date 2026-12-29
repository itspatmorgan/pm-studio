import fs from 'node:fs';
import path from 'node:path';
import type { ModuleBuild } from '#studio/module';
import type { FilmsContribution } from './films.ts';
import { filmPlaces } from './node/films.ts';

/** Says which prototypes have films, so only those have a Films page. */
export default {
  manifest({ root, includes }) {
    const all = path.join(root, 'src/prototypes');
    const prototypes = fs.globSync('*/*/meta.json', { cwd: all }).flatMap(meta => {
      const { studioId } = JSON.parse(fs.readFileSync(path.join(all, meta), 'utf8')) as { studioId?: string };
      return studioId && includes(studioId) && filmPlaces(path.join(all, path.dirname(meta))).length ? [studioId] : [];
    });
    return { data: { prototypes: prototypes.sort() }, errors: 0 };
  },
} satisfies ModuleBuild<FilmsContribution>;
