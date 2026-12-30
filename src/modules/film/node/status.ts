// Where a video's versions are in the studio, and where each one stands: what a round of notes starts from.
import fs from 'node:fs';
import path from 'node:path';
import { idIn as videoIdIn } from '../video.ts';
import { type Edit, visualOf } from './edits.ts';
import { videoFileOf } from './videos.ts';
import { readRounds, roundsOf, scriptHash } from './rounds.ts';
import { declared } from './version.ts';
import { videoOfFolder, ROOT } from './workspace.ts';

const prototypeOf = (dir: string) => path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype);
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

/** Where a video stands: its finished version, what's been said about it and at which moments, and whether its script has moved on. */
function videoStatus(dir: string, edit: Edit, { name, file, video }: NonNullable<ReturnType<typeof videoFileOf>>, url: string) {
  const [round] = roundsOf(readRounds(dir), name);
  return [
    `${edit.name}: ${round ? `${round.version}, ${round.stage}` : 'not finished yet'}`,
    ...(round?.note ? [`  Asked for next: ${round.note}`] : []),
    ...video.notes.map(note => `  At ${note.at.toFixed(1)}s: ${note.says}`),
    ...(round && scriptHash(dir, edit.at) !== round.script ? ['  Its script has changed since. Finish it again to see it everywhere.'] : []),
    `  ${addressOf(file, url) ?? path.relative(process.cwd(), file)}`,
  ].join('\n');
}

const STANDS: Record<string, string> = { selected: 'picked', rejected: 'rejected' };

/** Each video's newest version: its stage, how they've marked it, what they've asked for next, and whether its script has moved on. */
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
      const sources = files.map(name => ({ version: name.slice(0, -4), source: fs.readFileSync(path.join(visual, name), 'utf8') }));
      const picked = sources.find(({ source }) => declared(source, 'status') === 'selected');
      const [{ source }] = sources as [(typeof sources)[number]];
      const round = rounds[`${path.basename(visual)}-${version}`];
      const stands = STANDS[declared(source, 'status') ?? ''] ?? (picked ? `in the running, and ${picked.version} is picked` : 'in the running');
      const asked = declared(source, 'direction');
      return [
        `${edit.name}: ${version}, ${round?.stage ?? 'not made here'}, ${stands}`,
        ...(asked ? [`  Asked for next: ${asked}`] : []),
        ...(round && scriptHash(dir, edit.at) !== round.script ? ['  Its script has changed since. Make it again to see it.'] : []),
        `  ${addressOf(path.join(visual, newest), url) ?? path.relative(process.cwd(), path.join(visual, newest))}`,
      ].join('\n');
    })
    .join('\n');
}

/** A video's place among its prototype's files (meta.json `order`): after the video before it in its set, where the others are placed. */
export function placeInOrder(dir: string, visual: string) {
  const prototype = prototypeOf(dir);
  const file = path.join(prototype, 'meta.json');
  const meta = JSON.parse(fs.readFileSync(file, 'utf8')) as { order?: string[] };
  const order = meta.order;
  const place = (at: string) => path.relative(prototype, at).split(path.sep).join('/');
  const own = place(visual);
  if (!order || order.includes(own)) return;
  const set = [...new Set(fs.readdirSync(dir).filter(name => /^\d+-/.test(name)).sort().map(cut => place(visualOf(dir, { cut }))))];
  const before = set.slice(0, Math.max(0, set.indexOf(own))).reverse().find(each => order.includes(each));
  if (!before) return;
  order.splice(order.indexOf(before) + 1, 0, own);
  fs.writeFileSync(file, `${JSON.stringify(meta, null, 2)}\n`);
}
