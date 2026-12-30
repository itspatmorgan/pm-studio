// When everything in an edit happens. An edit says what's in each shot and how long it lasts, and this works out the rest, so making
// a shot longer never means adding up every time after it by hand. What an edit does write is kept. Plain text in, plain text out.
import { stillOf, tagOf } from './edit.ts';
import type { Track } from './lib/take.ts';

/** A shot or a note: anything in an edit with `clip` in its class. */
const CLIP = /<(?:video|div|img|section)\b[^>]*\sclass="(?:[^"]*\s)?clip(?:\s[^"]*)?"[^>]*>/g;
const ROOT = /<[^>]*\sdata-composition-id="[^"]*"[^>]*>/;
const { attribute, takeOf, heardOf, startOf, AUDIO } = tagOf;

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

/** The edit with every time it left out written in: where each shot and note starts, how long a note shows, and the video's length. */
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

/** The dial that says how long each shot lasts, and whether it says all of it, by the shot's id, from an edit as it's written: `data-duration="{length}"`, or `{end-start}`. */
export function trimsOf(written: string): Record<string, { dial: string; whole: boolean }> {
  const shots = [...written.matchAll(CLIP)].filter(([tag]) => isShot(tag));
  return Object.fromEntries(shots.flatMap(([tag], i) => {
    const dial = /^\{([a-z]\w*)((?:[+-][\w.]+)*)\}$/i.exec(attribute(tag, 'data-duration') ?? '');
    return dial ? [[attribute(tag, 'id') ?? `shot-${i + 1}`, { dial: dial[1]!, whole: !dial[2] }]] : [];
  }));
}

/** What to look at in an edit before anyone watches it. Each was once found by the person the video was for. With `tracks`, where the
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

/** What a page says beside the video, and when: `data-caption` on the shot each begins with. */
export const captionsOf = (html: string) => shotsOf(html).flatMap(({ tag, start }) => (attribute(tag, 'data-caption') ? [{ at: start, says: attribute(tag, 'data-caption')! }] : []));

/** What the video is as a whole, from the edit's root: what it shows in a sentence, the second that stands for it, and the visual type it's reviewed as. */
export function summaryOf(html: string) {
  const root = ROOT.exec(html)?.[0] ?? '';
  const length = Number(attribute(root, 'data-duration'));
  const still = attribute(root, 'data-still');
  // Close to the end, where a video rests.
  return { about: attribute(root, 'data-about'), type: attribute(root, 'data-type'), length, still: Math.round((still ? stillOf(length, still) : length * 0.9) * 10) / 10 };
}

/** A sound in the finished video. Times are in seconds, and `gain` in decibels. */
export type Heard = { /** What it's called (`data-name`), and the shot whose own sound it is. */ name?: string; shot?: string; src: string; at: number; from: number; seconds: number; gain: number; fadeIn: number; fadeOut: number };

/** How loud the whole video should be, in LUFS, if its edit says. */
export function loudnessOf(html: string) {
  const said = attribute(ROOT.exec(html)?.[0] ?? '', 'data-loudness');
  return said === undefined ? undefined : Number(said);
}

/** Everything a video plays, from an edit whose shots are in step with their takes: a shot's own sound (`data-sound`), and each `<audio>`,
 *  at a time, in a shot, or on every moment its take marked with a name (`data-on`). */
export function soundsOf(html: string, tracks: Record<string, Track>): Heard[] {
  const shots = shotsOf(html);
  const { length } = summaryOf(html);
  /** Too short to hear, and long enough that a cut in the middle of a wave doesn't click. */
  const EDGE = 0.03;
  const edgeOf = (shot: Shot) => Number(attribute(shot.tag, 'data-fade') ?? EDGE);
  const mediaOf = (shot: Shot) => Number(attribute(shot.tag, 'data-media-start') ?? 0);
  const own = shots.flatMap((shot, i) => {
    const gain = attribute(shot.tag, 'data-sound');
    const take = takeOf(shot.tag);
    if (gain === undefined || !take) return [];
    const next = shots[i + 1];
    // Where one shot becomes the next, so do their sounds.
    const over = (a: Shot | undefined, b: Shot | undefined) => (a && b?.enter ? Math.max(EDGE, a.start + a.length - b.start) : EDGE);
    return [{ shot: shot.id, src: `assets/footage/${take}.wav`, at: shot.start, from: mediaOf(shot), seconds: shot.length, gain: Number(gain), fadeIn: Math.max(edgeOf(shot), over(shots[i - 1], shot)), fadeOut: Math.max(edgeOf(shot), over(shot, next)) }];
  });
  const laid = [...html.matchAll(AUDIO)].flatMap(([tag]) => {
    const src = attribute(tag, 'src') ?? '';
    const number = (name: string, or: number) => Number(attribute(tag, name) ?? or);
    const named = (name: string) => {
      const id = attribute(tag, name);
      const shot = shots.find(s => s.id === id);
      if (id && !shot) throw new Error(`${src} plays in “${id}”, which isn't a shot. The shots are ${shots.map(s => s.id).join(', ')}.`);
      return shot;
    };
    const within = named('data-in');
    const through = named('data-through');
    const on = attribute(tag, 'data-on');
    const later = number('data-at', 0);
    const times = on
      ? (within ? [within] : shots).flatMap(shot => {
          const track = tracks[takeOf(shot.tag) ?? ''];
          const media = mediaOf(shot);
          return (track?.marks ?? []).filter(m => m.label === on && m.t / 1000 >= media - 0.001 && m.t / 1000 < media + shot.length).map(m => shot.start + m.t / 1000 - media + later);
        })
      : [number('data-start', within?.start ?? 0) + later];
    if (!times.length) throw new Error(`${src} plays on “${on}”, which no shot shows.`);
    const heard = heardOf(tag);
    const called = attribute(tag, 'data-name');
    const from = heard && attribute(tag, 'data-from') ? startOf(tag, tracks[heard]?.marks ?? []) : number('data-from', 0);
    if (from === undefined) throw new Error(`${src} starts from “${attribute(tag, 'data-from')}”, which ${heard} doesn't mark.`);
    const [, first, last] = /\{(\d+)-(\d+)\}/.exec(src) ?? [];
    return times.map((at, i) => {
      const end = through ? through.start + through.length + number('data-past', 0) : length;
      const fade = number('data-fade', EDGE);
      return { ...(called && { name: called }), src: first ? src.replace(/\{\d+-\d+\}/, String(Number(first) + (i % (Number(last) - Number(first) + 1)))) : src, at: Math.max(0, at), from, seconds: number('data-duration', end - at), gain: number('data-gain', 0), fadeIn: number('data-fade-in', fade), fadeOut: number('data-fade-out', fade) };
    });
  });
  return [...own, ...laid].filter(({ at, seconds }) => at < length && seconds > 0);
}
