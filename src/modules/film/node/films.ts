// A film's own file (<name>.otio), found from the edit it plays.
import fs from 'node:fs';
import path from 'node:path';
import { sameSetting, settingOf } from '../dials.ts';
import { editAt, type FilmFile, parseFilm, writeFilm } from '../film.ts';
import type { Edit } from './edits.ts';
import { dialsOf } from './scripts.ts';
import { filmOfFolder, ROOT } from './workspace.ts';

const slashes = (at: string) => at.split(path.sep).join('/');

/** The film that plays an edit, if it has one. Its finished version is hosted-media/films/<name>.mp4. */
export function filmFileOf(dir: string, edit: Pick<Edit, 'at'>): { name: string; file: string; source: string; film: FilmFile } | undefined {
  const prototype = path.join(ROOT, 'src/prototypes', filmOfFolder(dir).prototype);
  const at = slashes(path.relative(prototype, path.join(dir, edit.at)));
  for (const found of fs.globSync('**/*.otio', { cwd: prototype }).sort()) {
    const file = path.join(prototype, found);
    const source = fs.readFileSync(file, 'utf8');
    const film = parseFilm(source);
    if (film && editAt(slashes(found), film.edit) === at) return { name: path.basename(found, '.otio'), file, source, film };
  }
}

/** Keeps how the dials are set as the version that was finished, in place of an earlier one that was set the same. */
export function keepVersion(file: string, edit: Pick<Edit, 'file'>, version: string) {
  // As it is now: it can have been marked while the film was made.
  const source = fs.readFileSync(file, 'utf8');
  const film = parseFilm(source);
  if (!film) return;
  const set = settingOf(dialsOf(edit.file) ?? {});
  const kept = film.kept.filter(each => !(/^v\d+$/.test(each.name) && sameSetting(set, each.set)));
  fs.writeFileSync(file, writeFilm(source, { ...film, kept: [...kept, { name: version, set }] }));
}
