// A video's own file (<name>.otio), found from the edit it plays.
import fs from 'node:fs';
import path from 'node:path';
import { sameSetting, settingOf } from '../dials.ts';
import { editAt, type VideoFile, parseVideo, writeVideo } from '../video.ts';
import type { Edit } from './edits.ts';
import { dialsOf } from './scripts.ts';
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

/** Keeps how the dials are set as the version that was finished, in place of an earlier one that was set the same. */
export function keepVersion(file: string, edit: Pick<Edit, 'file'>, version: string) {
  // As it is now: it can have been marked while the video was made.
  const source = fs.readFileSync(file, 'utf8');
  const video = parseVideo(source);
  if (!video) return;
  const set = settingOf(dialsOf(edit.file) ?? {});
  const kept = video.kept.filter(each => !(/^v\d+$/.test(each.name) && sameSetting(set, each.set)));
  fs.writeFileSync(file, writeVideo(source, { ...video, kept: [...kept, { name: version, set }] }));
}
