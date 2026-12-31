// Where a video's versions are in the studio, which one is current and why each was made: what a round of notes starts from.
import fs from 'node:fs';
import path from 'node:path';
import { currentOf, idIn as videoIdIn } from '../video.ts';
import { type Edit, visualOf } from './edits.ts';
import { fullMissing, videoFileOf } from './videos.ts';
import { readRounds, scriptHash } from './rounds.ts';
import { ROOT } from './workspace.ts';

function idIn(file: string) {
  const source = fs.readFileSync(file, 'utf8');
  return file.endsWith('.otio') ? videoIdIn(source) : /@studio-id ([a-z0-9]+)/.exec(source.slice(0, 200))?.[1];
}

/** A version's address. A new one waits a moment for the running studio to give it its ID. */
export async function linkOf(file: string, url: string, wait = 5000) {
  for (const until = Date.now() + wait; !idIn(file) && Date.now() < until; ) await new Promise(next => setTimeout(next, 200));
  return addressOf(file, url);
}

function addressOf(file: string, url: string) {
  const [person, prototype] = path.relative(path.join(ROOT, 'src/prototypes'), file).split(path.sep);
  const { studioId } = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/prototypes', person!, prototype!, 'meta.json'), 'utf8')) as { studioId: string };
  const id = idIn(file);
  return id && `${url}/prototypes/${studioId}/artifacts/${id}`;
}

/** Where a video stands: its versions, and whether its script has moved on since the newest. */
function videoStatus(dir: string, edit: Edit, found: NonNullable<ReturnType<typeof videoFileOf>>, url: string) {
  const { name, file, video } = found;
  const missing = fullMissing(dir, found);
  const newest = video.versions.at(-1);
  const round = newest && readRounds(dir)[`${name}-${newest.name}`];
  return [
    `${edit.name}: ${newest ? `${currentOf(video)?.name ?? 'nothing'} is current` : 'not finished yet'}`,
    ...video.versions.toReversed().map(({ name: version, note, finished, setting }) => `  ${version}${finished === false ? ', set by hand and not finished yet' : setting ? ', set by hand since it was finished' : ''}${note ? `: ${note}` : ''}`),
    ...(round && scriptHash(dir, edit.at) !== round.script ? ['  Its script has changed since. Finish it again to see it everywhere.'] : []),
    ...(missing ? [`  ${missing}`] : []),
    `  ${addressOf(file, url) ?? path.relative(process.cwd(), file)}`,
  ].join('\n');
}

/** Each video's versions, the newest one's stage, and whether its script has moved on. */
export function statusOf(dir: string, edits: Edit[], url: string) {
  const rounds = readRounds(dir);
  return edits
    .map(edit => {
      const video = videoFileOf(dir, edit);
      if (video) return videoStatus(dir, edit, video, url);
      const visual = visualOf(dir, edit);
      const files = fs.existsSync(visual) ? fs.readdirSync(visual).filter(name => /^v\d+\.tsx$/.test(name)).sort().reverse() : [];
      const newest = files[0];
      if (!newest) return `${edit.name}: no versions yet`;
      const version = newest.slice(0, -4);
      const round = rounds[`${path.basename(visual)}-${version}`];
      return [
        `${edit.name}: ${version}, ${round?.stage ?? 'not made here'}`,
        ...(round && scriptHash(dir, edit.at) !== round.script ? ['  Its script has changed since. Make it again to see it.'] : []),
        `  ${addressOf(path.join(visual, newest), url) ?? path.relative(process.cwd(), path.join(visual, newest))}`,
      ].join('\n');
    })
    .join('\n');
}
