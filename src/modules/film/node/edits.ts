// A video's edits: one for each shape, or, for a set of videos cut from the same takes, one for each shape of each.
import fs from 'node:fs';
import path from 'node:path';
import { takesOf } from '../edit.ts';
import { readEdit } from './scripts.ts';
import { SHAPES } from './sizes.ts';

export type Edit = {
  /** What it's made as: `wide`, or in a set `03-wall`, with its shape after it when it has more than one. */
  name: string;
  /** Its folder in the video's: `wide`, or `03-wall/wide`. */
  at: string;
  /** Which of a set it is. */
  cut?: string;
  shape: string;
  file: string;
};

/** The name an edit's round is kept under, if it has one. */
export type AsOf = (edit: Pick<Edit, 'name'>) => string | undefined;

const shapesIn = (folder: string) => Object.keys(SHAPES).filter(shape => fs.existsSync(path.join(folder, shape, 'index.html')));

/** Every edit a video has, in order. */
export function editsIn(dir: string): Edit[] {
  const own = shapesIn(dir).map(shape => ({ name: shape, at: shape, shape, file: path.join(dir, shape, 'index.html') }));
  const set = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !SHAPES[entry.name])
    .map(entry => entry.name)
    .sort()
    .flatMap(cut => {
      const shapes = shapesIn(path.join(dir, cut));
      return shapes.map(shape => ({ name: shapes.length > 1 ? `${cut}-${shape}` : cut, at: path.join(cut, shape), cut, shape, file: path.join(dir, cut, shape, 'index.html') }));
    });
  return [...own, ...set];
}

/** The visual a video's versions are: its folder's place without the _film/. Each video of a set has its own beside the others, named without
 *  its number: `videos/_film/thread/03-wall` is `videos/wall`. */
export const visualOf = (dir: string, { cut }: Pick<Edit, 'cut'>) =>
  path.join(path.dirname(path.dirname(dir)), cut ? cut.replace(/^\d+-/, '') : path.basename(dir));

/** The edits asked for. A cut is named in full or by how it starts, such as 03. */
export function editsOf(dir: string, { shapes, cuts }: { shapes?: string[]; cuts?: string[] }): Edit[] {
  const all = editsIn(dir);
  const here = path.relative(process.cwd(), dir);
  if (!all.length) throw new Error(`${here}/ has no edits: a folder named ${Object.keys(SHAPES).join(', ')} with an index.html, or for a set, one for each video with those inside.`);
  for (const shape of shapes ?? []) if (!all.some(e => e.shape === shape)) throw new Error(`${here}/ has no ${shape} edit. It has ${[...new Set(all.map(e => e.shape))].join(', ')}.`);
  for (const cut of cuts ?? []) if (!all.some(e => e.cut?.startsWith(cut))) throw new Error(`${here}/ has no video called ${cut}. It has ${[...new Set(all.flatMap(e => e.cut ?? []))].join(', ') || 'only one'}.`);
  const edits = all.filter(e => (!shapes || shapes.includes(e.shape)) && (!cuts || cuts.some(cut => e.cut?.startsWith(cut))));
  for (const { file } of edits)
    for (const take of takesOf(readEdit(file)))
      if (!fs.existsSync(path.join(dir, `${take}.take.ts`))) throw new Error(`${path.relative(process.cwd(), file)} uses ${take}, which has no ${take}.take.ts.`);
  return edits;
}

/** Why each video's next version was made, by its edit's name. Several videos take a note each, named by how the video starts: `03: Only the tile's sounds`. */
export function notesFor(edits: Edit[], said: string[]) {
  const notes = new Map<string, string>();
  for (const each of said) {
    const [, start, text] = /^(\d[\w-]*):\s*([\s\S]+)$/.exec(each) ?? [];
    const its = start ? edits.filter(edit => edit.cut?.startsWith(start)) : edits;
    if (!its.length) throw new Error(`No video being made starts with ${start}, so there’s nowhere to keep “${each}”.`);
    if (!start && its.length > 1) throw new Error(`Say which video “${each}” is about, such as --note "${its[0]!.cut?.split('-')[0] ?? its[0]!.name}: …".`);
    for (const { name } of its) notes.set(name, [notes.get(name), text ?? each].filter(Boolean).join(' '));
  }
  return notes;
}
