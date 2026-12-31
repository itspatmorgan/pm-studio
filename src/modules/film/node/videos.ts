// A video's own file (<name>.otio), found from the edit it plays.
import fs from 'node:fs';
import path from 'node:path';
import { moduleEnabled } from '#studio/server';
import { summaryOf } from '../timeline.ts';
import { currentOf, editAt, finishedAs, type VideoFile, type VideoVersion, parseVideo, writeVideo } from '../video.ts';
import type { Edit } from './edits.ts';
import { ran } from './compose.ts';
import { fullOf, inCloud, shareFull, whereFull } from './full.ts';
import { readEdit } from './scripts.ts';
import { SHAPES, toWeb, webSize } from './sizes.ts';
import { videoOfFolder, ROOT } from './workspace.ts';

const slashes = (at: string) => at.split(path.sep).join('/');

/** The video that plays an edit, if it has one. Its finished version is hosted-media/videos/<name>.mp4. */
export function videoFileOf(dir: string, edit: Pick<Edit, 'at'>): { name: string; file: string; source: string; video: VideoFile } | undefined {
  const prototype = path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype);
  const at = slashes(path.relative(prototype, path.join(dir, edit.at)));
  for (const found of fs.globSync('**/*.otio', { cwd: prototype }).sort()) {
    const file = path.join(prototype, found);
    const source = fs.readFileSync(file, 'utf8');
    const video = parseVideo(source);
    if (video && editAt(slashes(found), video.edit) === at) return { name: path.basename(found, '.otio'), file, source, video };
  }
}

type Found = NonNullable<ReturnType<typeof videoFileOf>>;

/** A finished version's full version: the current one's, unless another is named. Downloaded first if only the cloud has it. */
export const fullVersion = async (dir: string, { name, video }: Found, version = currentOf(video)?.name) => (version ? fullOf(dir, `${name}-${version}`) : undefined);

/** Makes a full version's web copy, in hosted-media/videos/: all a page or a review needs, with its still beside it by the same name: what shows
 *  before it plays, and where the video itself isn't. */
export async function hostCut(made: string, to: string, edit: Pick<Edit, 'shape' | 'file'>) {
  await ran('ffmpeg', ['-v', 'error', '-y', '-i', made, ...toWeb(webSize(SHAPES[edit.shape]!)), to]);
  await stillOf(to, summaryOf(readEdit(edit.file)).still);
}

export async function stillOf(video: string, at: number) {
  const still = video.replace(/\.mp4$/, '.jpg');
  fs.rmSync(still, { force: true });
  await ran('ffmpeg', ['-v', 'error', '-y', '-ss', String(at), '-i', video, '-frames:v', '1', '-q:v', '5', still]);
  // An older version can be over by then.
  if (!fs.existsSync(still)) await ran('ffmpeg', ['-v', 'error', '-y', '-i', video, '-frames:v', '1', '-q:v', '5', still]);
}

/** Adds the version that was just finished, which is the current one from then on. */
export function addVersion(file: string, version: VideoVersion) {
  // As it is now: its dials can have been set while the video was made.
  const source = fs.readFileSync(file, 'utf8');
  const video = parseVideo(source);
  if (!video) return;
  fs.writeFileSync(file, writeVideo(source, finishedAs(video, version)));
}

const webOf = (dir: string, name: string) => path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype, 'hosted-media/videos', `${name}.mp4`);

/** Makes the current version's web copy again from its full version, and puts that in the cloud if only this computer has it. */
export async function remakeWeb(dir: string, edit: Pick<Edit, 'at' | 'shape' | 'file' | 'name'>) {
  const found = videoFileOf(dir, edit);
  const version = found && currentOf(found.video)?.name;
  if (!version) throw new Error(`${edit.name} has no finished version.`);
  const full = await fullVersion(dir, found);
  if (!full) throw new Error(`${edit.name}: ${version}’s full version is only on the computer that finished it. Run this there.`);
  await hostCut(full, webOf(dir, found.name), edit);
  await shareFull(dir, `${found.name}-${version}`);
  if (whereFull(dir, `${found.name}-${version}`, true) === 'here') await shareFull(dir, `${found.name}-${version}`, true);
  return version;
}

/** What to do about a current version whose full version isn't in the cloud, or nothing. */
export function fullMissing(dir: string, { name, video }: Found) {
  const version = currentOf(video)?.name;
  if (!version || !moduleEnabled('media') || inCloud(dir, `${name}-${version}`)) return;
  return whereFull(dir, `${name}-${version}`) ? `The full version of ${version} is only on this computer. --web puts it in the cloud.` : `The full version of ${version} isn’t in the cloud. Run --web on the computer that finished it.`;
}

/** Makes one of a video's versions the one that's played everywhere. Its script and dials stay as they are, for the next version. */
export async function makeCurrent(dir: string, edit: Pick<Edit, 'at' | 'shape' | 'file'>, version: string) {
  const found = videoFileOf(dir, edit);
  if (!found) throw new Error('Only a video that has a file has a current version.');
  const { name, file, video } = found;
  if (!video.versions.some(each => each.name === version)) throw new Error(`${name} has no ${version}. Its versions are ${video.versions.map(each => each.name).join(', ') || 'not finished yet'}.`);
  if (video.versions.some(each => each.name === version && each.finished === false)) throw new Error(`${version} isn’t finished yet. Finish it with --final --add.`);
  if (currentOf(video)?.name === version) return;
  const full = await fullVersion(dir, found, version);
  if (!full) throw new Error(`${version}’s full version is only on the computer that finished it. Make it current there.`);
  await hostCut(full, webOf(dir, name), edit);
  await shareFull(dir, `${name}-${version}`);
  const source = fs.readFileSync(file, 'utf8');
  const now = parseVideo(source)!;
  fs.writeFileSync(file, writeVideo(source, { ...now, current: currentOf({ ...now, current: undefined })?.name === version ? undefined : version }));
}
