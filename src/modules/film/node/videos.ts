// A video's own file (<name>.otio), found from the edit it plays.
import fs from 'node:fs';
import path from 'node:path';
import { summaryOf } from '../timeline.ts';
import { currentOf, editAt, finishedAs, type VideoFile, type VideoVersion, parseVideo, writeVideo } from '../video.ts';
import type { Edit } from './edits.ts';
import { ran } from './compose.ts';
import { readRounds } from './rounds.ts';
import { readEdit } from './scripts.ts';
import { SHAPES, toWeb, webSize } from './sizes.ts';
import { videoOfFolder, ROOT, workOf } from './workspace.ts';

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

/** A finished version's full-size cut, if it's on this computer: the current one's, unless another is named. */
export function cutOf(dir: string, { name, video }: NonNullable<ReturnType<typeof videoFileOf>>, version = currentOf(video)?.name) {
  const cut = version && readRounds(dir)[`${name}-${version}`]?.cut;
  const file = cut && path.join(workOf(dir).renders, cut);
  return file && fs.existsSync(file) ? file : undefined;
}

/** Puts a cut in hosted-media/videos/ at the web's size, which is all a page or a review needs, with its still beside it by the same
 *  name: what shows before it plays, and where the video itself isn't. */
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

/** Makes one of a video's versions the one that's played everywhere. Its script and dials stay as they are, for the next version. */
export async function makeCurrent(dir: string, edit: Pick<Edit, 'at' | 'shape' | 'file'>, version: string) {
  const found = videoFileOf(dir, edit);
  if (!found) throw new Error('Only a video that has a file has a current version.');
  const { name, file, video } = found;
  if (!video.versions.some(each => each.name === version)) throw new Error(`${name} has no ${version}. Its versions are ${video.versions.map(each => each.name).join(', ') || 'not finished yet'}.`);
  if (video.versions.some(each => each.name === version && each.finished === false)) throw new Error(`${version} isn’t finished yet. Finish it with --final --add.`);
  if (currentOf(video)?.name === version) return;
  const cut = cutOf(dir, found, version);
  if (!cut) throw new Error(`${version}’s full-size cut isn’t on this computer. Make it current on the one that finished it.`);
  await hostCut(cut, path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype, 'hosted-media/videos', `${name}.mp4`), edit);
  const source = fs.readFileSync(file, 'utf8');
  const now = parseVideo(source)!;
  fs.writeFileSync(file, writeVideo(source, { ...now, current: currentOf({ ...now, current: undefined })?.name === version ? undefined : version }));
}
