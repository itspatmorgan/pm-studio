// The files kept outside Git that only a visual's earlier versions play, which stay on the computer that made them
// (ModuleBuild.drafts). Published, such a version shows its still.
import fs from 'node:fs';
import path from 'node:path';
import { readDeclaration } from '../declaration.ts';
import { prototypeIds, prototypePath } from './prototypes.ts';

const VERSION = /^v\d{2,}\.tsx$/;
const PLAYED = /\.(?:mp4|m4v|mov|webm)$/i;
const PICTURE = /\.(?:jpe?g|png|webp)$/i;
const IMPORTED = /from\s+['"]([^'"?]+)/g;
const TEXT = /\.(?:[cm]?[jt]sx?|json|md|mdx|css|html|canvas)$/;

export type Version = { file: string; source: string; current: boolean; live: boolean };

/** The videos a version plays that have their still beside them, by the same name, which it shows in a video's place. */
export function videosIn(file: string, source: string): string[] {
  const imports = [...source.matchAll(IMPORTED)].map(([, to]) => path.resolve(path.dirname(file), to!));
  const pictures = new Set(imports.filter(each => PICTURE.test(each)).map(each => each.replace(PICTURE, '')));
  return imports.filter(
    each =>
      PLAYED.test(each) &&
      each.includes(`${path.sep}hosted-media${path.sep}`) &&
      pictures.has(each.replace(PLAYED, '')),
  );
}

/** A version is online while it's its visual's current one or in use somewhere (`live`). A video of any other is a draft once its still is beside it, by the same name, to show in its place, and nothing else in `src/` names it. */
export function draftsIn(root: string): string[] {
  const candidates = new Set<string>();
  const earlier = new Set<string>();
  for (const id of prototypeIds(root))
    for (const versions of visualsIn(prototypePath(root, id))) {
      const current = versions.find(version => version.current) ?? versions.at(-1);
      for (const version of versions) {
        if (version === current || version.live) continue;
        for (const video of videosIn(version.file, version.source)) {
          candidates.add(video);
          earlier.add(version.file);
        }
      }
    }
  if (!candidates.size) return [];
  // Beside the video, its path from hosted-media/ names it. Elsewhere that could be another prototype's, or an example in a
  // document, so there the name has its prototype's folder too.
  const named = [...candidates].map(video => {
    const at = video.lastIndexOf(`${path.sep}hosted-media${path.sep}`);
    const home = video.slice(0, at);
    const name = video
      .slice(at + 1)
      .split(path.sep)
      .join('/');
    return { video, home: home + path.sep, near: name, far: `${path.basename(home)}/${name}` };
  });
  for (const file of textIn(path.join(root, 'src'))) {
    if (earlier.has(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (!text.includes('hosted-media/')) continue;
    for (const { video, home, near, far } of named)
      if (text.includes(file.startsWith(home) ? near : far)) candidates.delete(video);
  }
  return [...candidates].sort();
}

// Every folder of versions in a prototype, oldest first.
export function* visualsIn(dir: string): Generator<Version[]> {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const versions = entries
    .filter(entry => entry.isFile() && VERSION.test(entry.name))
    .map(entry => path.join(dir, entry.name))
    .sort()
    .flatMap(file => {
      const source = fs.readFileSync(file, 'utf8');
      const said = readDeclaration(source);
      if (!said) return [];
      return [{ file, source, current: Boolean(said.current), live: Boolean(said.live) }];
    });
  if (versions.length) yield versions;
  for (const entry of entries)
    if (entry.isDirectory() && !/^[_.]|^hosted-media$/.test(entry.name)) yield* visualsIn(path.join(dir, entry.name));
}

// Every file under a folder that can name another, besides what hosted-media/ holds.
function* textIn(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'hosted-media' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* textIn(full);
    else if (TEXT.test(entry.name)) yield full;
  }
}
