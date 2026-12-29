// When everything in an edit happens. An edit says what's in each shot and how long it lasts, and this works out the rest, so making
// a shot longer never means adding up every time after it by hand. What an edit does write is kept. Plain text in, plain text out.
import { stillOf, tagOf } from './edit.ts';
import type { Track } from './lib/take.ts';

/** A shot or a note: anything in an edit with `clip` in its class. */
const CLIP = /<(?:video|div|img|section)\b[^>]*\sclass="(?:[^"]*\s)?clip(?:\s[^"]*)?"[^>]*>/g;
const ROOT = /<[^>]*\sdata-composition-id="[^"]*"[^>]*>/;
const { attribute, takeOf, startOf } = tagOf;

/** How long a change from one shot to the next takes, in seconds, unless `data-over` says. */
const OVER = 0.8;
const thousandths = (n: number) => Math.round(n * 1000) / 1000;
const close = (a: number, b: number) => Math.abs(a - b) < 0.02;

const isNote = (tag: string) => attribute(tag, 'data-say') !== undefined || attribute(tag, 'data-in') !== undefined;
const isShot = (tag: string) => !isNote(tag) && /\sclass="(?:[^"]*\s)?shot(?:\s[^"]*)?"/.test(tag);

/** How long a note shows, in seconds: it's typed (cuts.js), then held long enough to read. */
const reading = (words: string) => thousandths(0.25 + words.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().length * 0.028 + 1.5);

const withAll = (tag: string, all: Record<string, string | number>) =>
  Object.entries(all).reduce((t, [name, value]) => (attribute(t, name) === undefined ? t.replace(/\s*\/?>$/, ` ${name}="${value}">`) : t), tag);

/** The edit with every time it left out written in: where each shot and note starts, how long a note shows, and the film's length. */
export function laidOut(html: string): string {
  let end = 0;
  let n = 0;
  const shots = new Map<string, number>();
  const timed = html.replace(CLIP, tag => {
    if (!isShot(tag)) return tag;
    n++;
    const id = attribute(tag, 'id') ?? `shot-${n}`;
    const length = Number(attribute(tag, 'data-duration'));
    if (!(length > 0)) throw new Error(`${id} needs a data-duration: how long it lasts, in seconds.`);
    const over = n > 1 && attribute(tag, 'data-enter') ? Number(attribute(tag, 'data-over') ?? OVER) : 0;
    const start = Number(attribute(tag, 'data-start') ?? thousandths(end - over));
    end = start + length;
    shots.set(id, start);
    // Two shots that share time can't share a track.
    return withAll(tag, { id, 'data-start': start, 'data-track-index': n % 2 });
  });
  let notes = 0;
  const noted = timed.replace(CLIP, (tag, at: number) => {
    if (!isNote(tag)) return tag;
    notes++;
    const id = attribute(tag, 'id') ?? `note-${notes}`;
    const within = attribute(tag, 'data-in');
    if (attribute(tag, 'data-start') === undefined && !shots.has(within ?? '')) throw new Error(`${id} shows in ${within ? `“${within}”, which isn't a shot` : 'no shot: name one with data-in'}. The shots are ${[...shots.keys()].join(', ')}.`);
    const words = timed.slice(at + tag.length, timed.indexOf('</div>', at));
    return withAll(tag, { id, 'data-start': thousandths((shots.get(within ?? '') ?? 0) + Number(attribute(tag, 'data-at') ?? 0.3)), 'data-duration': reading(words), 'data-track-index': 2 });
  });
  return noted.replace(ROOT, tag => withAll(tag, { 'data-start': 0, 'data-duration': thousandths(end) }));
}

export type Shot = { id: string; start: number; length: number; enter?: string; tag: string };

/** An edit's shots in the order they show. */
export const shotsOf = (html: string): Shot[] =>
  [...html.matchAll(CLIP)]
    .filter(([tag]) => isShot(tag))
    .map(([tag]) => ({ id: attribute(tag, 'id') ?? '', start: Number(attribute(tag, 'data-start')), length: Number(attribute(tag, 'data-duration')), enter: attribute(tag, 'data-enter'), tag }))
    .sort((a, b) => a.start - b.start);

/** What to look at in an edit before anyone watches it. Each was once found by the person the film was for. With `tracks`, where the
 *  footage of each shot starts is known too. */
export function worries(html: string, tracks: Record<string, Track> = {}): string[] {
  const shots = shotsOf(html);
  const said: string[] = [];
  const size = Number(attribute(ROOT.exec(html)?.[0] ?? '', 'data-width') ?? 1920);
  for (const [i, shot] of shots.entries()) {
    const before = shots[i - 1];
    if (!before) continue;
    const end = before.start + before.length;
    if (!shot.enter && !close(shot.start, end))
      said.push(shot.start < end ? `${shot.id} starts ${(end - shot.start).toFixed(2)}s before ${before.id} ends, and covers it.` : `Nothing shows for ${(shot.start - end).toFixed(2)}s before ${shot.id}.`);
    if (shot.enter === 'grow' || shot.enter === 'into') {
      const width = (name: string) => Number(attribute(shot.tag, name)?.trim().split(/\s+/)[2] ?? size);
      const times = width('data-box') / width('data-focus');
      if (times > 0.85 && times < 1.5) said.push(`${before.id} to ${shot.id} changes size by only ${times.toFixed(2)} times, so it reads as a jump. Film both in one take and let the camera draw back (wide), or cut to something else.`);
    }
    const take = takeOf(shot.tag);
    const track = take && take === takeOf(before.tag) ? tracks[take] : undefined;
    if (!track) continue;
    const from = startOf(shot.tag, track.marks);
    const left = startOf(before.tag, track.marks);
    const twice = left === undefined || from === undefined ? 0 : left + before.length - from;
    // Under a tenth of a second is a frame or two of rounding. Starting again from the top is meant.
    if (!shot.enter && twice > 0.1 && from! > left!) said.push(`${shot.id} shows the last ${twice.toFixed(2)}s of ${before.id} again. End ${before.id} at ${thousandths(from! - left!)}s.`);
  }
  return said;
}

/** What a page says beside the film, and when: `data-caption` on the shot each begins with. */
export const captionsOf = (html: string) => shotsOf(html).flatMap(({ tag, start }) => (attribute(tag, 'data-caption') ? [{ at: start, says: attribute(tag, 'data-caption')! }] : []));

/** What the film is as a whole, from the edit's root: what it shows in a sentence, the second that stands for it, and the visual type it's reviewed as. */
export function summaryOf(html: string) {
  const root = ROOT.exec(html)?.[0] ?? '';
  const length = Number(attribute(root, 'data-duration'));
  const still = attribute(root, 'data-still');
  // Close to the end, where a film rests.
  return { about: attribute(root, 'data-about'), type: attribute(root, 'data-type'), length, still: Math.round((still ? stillOf(length, still) : length * 0.9) * 10) / 10 };
}
