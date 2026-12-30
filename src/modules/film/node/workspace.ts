// Where a video's script is, and where everything heavy it makes goes: never beside the script, since the dev server watches it.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleEnabled } from '#studio/server';

export const ROOT = fileURLToPath(new URL('../../../../', import.meta.url)).replace(/\/$/, '');
const PROTOTYPES = path.join(ROOT, 'src', 'prototypes');

const EXAMPLE = 'src/prototypes/ada/launch/videos/_film/hero/';

/** The video a folder holds: its prototype, as a path in src/prototypes, and its place among what the prototype makes.
 *  `videos/_film/hero` is hero, and `early-versions/_film/street` is early-versions-street. */
export function videoOfFolder(dir: string) {
  const [person, prototype, ...inside] = path.relative(PROTOTYPES, dir).split(path.sep);
  if (person === '..' || inside.at(-2) !== '_film') throw new Error(`A video is a folder in a prototype's _film/, such as ${EXAMPLE}. ${path.relative(ROOT, dir)} isn't one.`);
  const names = inside.filter((name, i) => name !== '_film' && !(i === 0 && name === 'videos'));
  return { prototype: `${person}/${prototype}`, place: `${prototype}/films/${names.join('-')}` };
}

/** The video a person means: its folder, or the same path without the _film/, which is also where its versions are. */
export function videoNamed(said: string) {
  for (const base of [process.cwd(), ROOT, PROTOTYPES]) {
    const at = path.resolve(base, said);
    for (const dir of [path.join(path.dirname(at), '_film', path.basename(at)), at])
      if (dir.startsWith(PROTOTYPES + path.sep) && path.basename(path.dirname(dir)) === '_film' && fs.existsSync(dir)) return dir;
  }
  throw new Error(`There's no video at ${said}. Its folder is ${EXAMPLE}, and its name is ada/launch/videos/hero.`);
}

/** Where a video that isn't made yet goes, from the name it will have: ada/launch/videos/hero. */
export function videoFolder(said: string) {
  const at = path.resolve(PROTOTYPES, said.replace(/^src\/prototypes\//, ''));
  const dir = path.basename(path.dirname(at)) === '_film' ? at : path.join(path.dirname(at), '_film', path.basename(at));
  const { prototype } = videoOfFolder(dir);
  if (!fs.existsSync(path.join(PROTOTYPES, prototype))) throw new Error(`There's no prototype at src/prototypes/${prototype}.`);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(path.basename(dir))) throw new Error('A video is named in small letters, numbers and dashes, such as hero.');
  return dir;
}

const made = new Map<string, string>();

/** The folder for a video's footage, its assembled edits and its renders: in the cutting room while that's on, so it's shared by
 *  every worktree and outlives them. Its dark version is filmed beside the light one, and its cuts go with the rest. */
export function workOf(dir: string, dark = false) {
  const { place } = videoOfFolder(dir);
  let work = made.get(place);
  if (!work) {
    if (moduleEnabled('cutting-room')) {
      // Its command, since a module can't import another that can be removed.
      const command = path.join(ROOT, 'src/modules/cutting-room/node/cli.ts');
      work = execFileSync(process.execPath, [command, 'where', place], { cwd: ROOT, encoding: 'utf8' }).trim();
    } else work = path.join(ROOT, 'node_modules/.cache/studio-film', place);
    made.set(place, work);
  }
  const at = work;
  const own = dark ? '-dark' : '';
  return { footage: path.join(at, `footage${own}`), edit: path.join(at, `edit${own}`), renders: path.join(at, 'renders') };
}
