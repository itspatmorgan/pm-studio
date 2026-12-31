// The files saved from a prototype's visuals, and from what other modules make files of, as Media lists them
// (ModuleBuild.madeFrom): which version each was drawn from, and whether that version has been redrawn since.
import fs from 'node:fs';
import path from 'node:path';
import type { MadeFile, RouteContent } from '#studio/module';
import { nameFrom } from '#studio/files';
import { SAVED_TYPES } from '../exportPlan.ts';
import { EXPORTS_FILE, pixelsOf, SAVED_DIR, savedProblems, withoutSaved, type SavedFile } from '../saved.ts';
import { visualsIn } from './drafts.ts';
import { drawingHash } from './drawing.ts';
import { madeFiles, makerOf } from './made.ts';

const idOf = (source: string) => /@studio-id ([a-z0-9]+)/.exec(source.slice(0, 200))?.[1];
const nameOf = (at: string) => nameFrom(path.posix.basename(at).replace(/\.\w+$/, ''));

export function savedIn(root: string, prototype: string): MadeFile[] {
  const dir = path.join(root, prototype);
  const record = path.join(dir, EXPORTS_FILE);
  if (!fs.existsSync(record)) return [];
  const saved = JSON.parse(fs.readFileSync(record, 'utf8')) as SavedFile;
  // The build says what's wrong with one that can't be read.
  if (savedProblems(saved).length) return [];
  const wanted = new Set(saved.exports.map(entry => entry.version));
  type From = Pick<MadeFile, 'from' | 'version' | 'earlier'> & { drawing: string };
  const versions = new Map<string, From>();
  for (const visual of visualsIn(dir)) {
    const current = visual.find(version => version.current) ?? visual.at(-1);
    for (const { file, source } of visual) {
      const id = idOf(source);
      if (!id || !wanted.has(id)) continue;
      const at = path.relative(dir, path.dirname(file)).split(path.sep).join('/');
      versions.set(id, {
        from: { path: at, name: nameOf(at) },
        version: path.basename(file, '.tsx'),
        ...(file !== current?.file && { earlier: true as const }),
        drawing: makerOf(root, path.relative(root, file), source)?.offer.drawing ?? drawingHash(source),
      });
    }
  }
  for (const [id, { path: at, offer }] of madeFiles(
    root,
    prototype,
    [...wanted].filter(id => !versions.has(id)),
  ))
    versions.set(id, { from: { path: at, name: nameOf(at) }, drawing: offer.drawing });
  return saved.exports.map(entry => {
    const { drawing, ...made } = versions.get(entry.version) ?? {
      from: { path: entry.version, name: 'Removed' },
      drawing: entry.drawing,
    };
    const { width, height } = pixelsOf(entry);
    return {
      file: `${prototype}/${SAVED_DIR}/${entry.file}`,
      ...made,
      ...(versions.has(entry.version) && { opens: entry.version }),
      name: `${SAVED_TYPES[entry.type].label} ${width}×${height}${entry.theme === 'dark' ? ', dark' : ''}`,
      ...(drawing !== entry.drawing && { changed: true as const }),
    };
  });
}

/** Takes deleted files out of the record. */
export function forgetSaved(files: RouteContent, removed: readonly string[]) {
  const names = removed.flatMap(file => (file.startsWith(`${SAVED_DIR}/`) ? [file.slice(SAVED_DIR.length + 1)] : []));
  if (names.length && files.read(EXPORTS_FILE))
    files.updateJson<SavedFile>(EXPORTS_FILE, file => withoutSaved(file, names));
}
