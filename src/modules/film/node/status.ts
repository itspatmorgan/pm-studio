// Where a film's versions are in the studio, and where each one stands: what a round of notes starts from.
import fs from 'node:fs';
import path from 'node:path';
import { editAt, parseFilm } from '../film.ts';
import { type Edit, visualOf } from './edits.ts';
import { readRounds, scriptHash } from './rounds.ts';
import { declared } from './version.ts';
import { filmOfFolder, ROOT } from './workspace.ts';

const prototypeOf = (dir: string) => path.join(ROOT, 'src/prototypes', filmOfFolder(dir).prototype);
const idIn = (file: string) => /@studio-id ([a-z0-9]+)/.exec(fs.readFileSync(file, 'utf8').slice(0, 200))?.[1];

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

/** What's been said about an edit in the films of its prototype that play it (<name>.otio), each at its moment. */
function notesOn(dir: string, edit: Edit) {
  const prototype = prototypeOf(dir);
  const slashes = (at: string) => at.split(path.sep).join('/');
  const at = slashes(path.relative(prototype, path.join(dir, edit.at)));
  const films = fs.globSync('**/*.otio', { cwd: prototype });
  return films.flatMap(name => {
    const film = parseFilm(fs.readFileSync(path.join(prototype, name), 'utf8'));
    return film && editAt(slashes(name), film.edit) === at ? film.notes.map(note => `  At ${note.at.toFixed(1)}s: ${note.says}`) : [];
  });
}

const STANDS: Record<string, string> = { selected: 'picked', rejected: 'rejected' };

/** Each film's newest version: its stage, how they've marked it, what they've asked for next, and whether its script has moved on. */
export function statusOf(dir: string, edits: Edit[], url: string) {
  const rounds = readRounds(dir);
  return edits
    .map(edit => {
      const visual = visualOf(dir, edit);
      const files = fs.existsSync(visual) ? fs.readdirSync(visual).filter(name => /^v\d+\.tsx$/.test(name)).sort().reverse() : [];
      const newest = files[0];
      const notes = notesOn(dir, edit);
      if (!newest) return [`${edit.name}: no versions yet`, ...notes].join('\n');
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
        ...notes,
        ...(round && scriptHash(dir, edit.at) !== round.script ? ['  Its script has changed since. Make it again to see it.'] : []),
        `  ${addressOf(path.join(visual, newest), url) ?? path.relative(process.cwd(), path.join(visual, newest))}`,
      ].join('\n');
    })
    .join('\n');
}

/** A film's place among its prototype's files (meta.json `order`): after the film before it in its set, where the others are placed. */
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
