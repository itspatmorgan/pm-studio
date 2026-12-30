// What an edit says about its footage, read from its index.html: the takes it's cut from, and where each shot starts in one.
// A shot that names a moment (data-from="tiles+0.5") is kept in step with the take's marks, so filming again never means
// finding every cut again by hand. Plain text in, plain text out.
import type { Track } from './lib/take.ts';

const SHOT = /<video\b[^>]*>/g;
const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const takeOf = (tag: string) => /^assets\/footage\/([\w-]+)\.mp4$/.exec(attribute(tag, 'src') ?? '')?.[1];

const AUDIO = /<audio\b[^>]*>/g;
/** The take whose own sound an edit's `<audio>` plays. */
const heardOf = (tag: string) => /^assets\/footage\/([\w-]+)\.wav$/.exec(attribute(tag, 'src') ?? '')?.[1];

/** The takes an edit is cut from, each once: those it shows, and those it only plays the sound of. */
export const takesOf = (html: string) => [...new Set([...[...html.matchAll(SHOT)].flatMap(([tag]) => takeOf(tag) ?? []), ...[...html.matchAll(AUDIO)].flatMap(([tag]) => heardOf(tag) ?? [])])];

/** Each shot of footage: which it is, its take, and the second of it the shot starts at. */
export const sourcesOf = (html: string) => [...html.matchAll(SHOT)].flatMap(([tag], i) => (takeOf(tag) ? [{ i, take: takeOf(tag)!, from: Number(attribute(tag, 'data-media-start') ?? 0) }] : []));

/** The edit with a canvas in place of each shot, for compositor.js to draw on: footage by its place in the edit, a picture by its address.
 *  Its sounds are mixed apart, so nothing of them is loaded. */
export function onCanvas(html: string): string {
  let i = -1;
  return html
    .replace(/<audio\b[^>]*>(?:\s*<\/audio>)?/g, '')
    .replace(/(<video\b[^>]*>)(?:\s*<\/video>)?/g, (whole, tag: string) => (i++, takeOf(tag) ? `${tag.replace(/^<video/, `<canvas data-shot="${i}"`).replace(/\ssrc="[^"]*"/, '')}</canvas>` : whole))
    .replace(/<img\b[^>]*>/g, tag => (/\sclass="(?:[^"]*\s)?shot(?:\s[^"]*)?"/.test(tag) ? `${tag.replace(/^<img/, '<canvas data-shot').replace(/\ssrc="/, ' data-picture="').replace(/\s*\/?>$/, '>')}</canvas>` : tag));
}

/** The composition's own settings: how long it runs, in seconds, and its frames a second. 30 unless it says otherwise. */
export function videoOf(html: string) {
  const root = /<[^>]*\sdata-composition-id="[^"]*"[^>]*>/.exec(html)?.[0] ?? '';
  const length = Number(attribute(root, 'data-duration'));
  if (!(length > 0)) throw new Error('The edit’s root needs a data-duration, or shots to work it out from: how long the video runs, in seconds.');
  return { length, fps: Number(attribute(root, 'data-fps') ?? 30) };
}

/** When in its take a shot begins, in seconds: its moment, once the take has marked it, or the time it's written with. */
function startOf(tag: string, marks: Track['marks']): number | undefined {
  const from = attribute(tag, 'data-from');
  if (from === undefined) return Number(attribute(tag, 'data-media-start') ?? 0);
  const [, label, later] = /^(.+?)(?:\+(\d+(?:\.\d+)?))?$/.exec(from) ?? [];
  const mark = marks.find(m => m.label === label);
  return mark && Math.round(mark.t + Number(later ?? 0) * 1000) / 1000;
}
/** How a shot's tag is read, for timeline.ts. */
export const tagOf = { attribute, takeOf, heardOf, startOf, AUDIO };

const missing = (tag: string, take: string, marks: Track['marks']) =>
  new Error(`${attribute(tag, 'id') ?? take} starts from “${attribute(tag, 'data-from')}”, which ${take} doesn't mark. It marks ${marks.map(m => m.label).join(', ') || 'nothing'}.`);

/** How far into a shot the picture that stands for it is, in seconds: its `data-still`, or once it has had time to happen. */
export const stillOf = (length: number, still?: string | null) => (still ? Number(still) : length * 0.7);

/** A shot's picture: which shot it is, and the moment in its take. The same `moment` is the same picture. */
export type Still = { tag: string; i: number; still: number; moment: string };

/** The pictures a storyboard needs of one take. */
export const stillsFrom = (html: string, take: string): Still[] =>
  [...html.matchAll(SHOT)].flatMap(([tag], i) => {
    if (takeOf(tag) !== take) return [];
    const still = stillOf(Number(attribute(tag, 'data-duration') ?? 0), attribute(tag, 'data-still'));
    return [{ tag, i, still, moment: `${attribute(tag, 'data-from') ?? attribute(tag, 'data-media-start') ?? 0} ${still}` }];
  });

/** Those whose moment has come, `ms` into the take. */
export const dueAt = (stills: Still[], ms: number, marks: Track['marks']) => stills.filter(({ tag, still }) => ms >= ((startOf(tag, marks) ?? Infinity) + still) * 1000);

/** Why a picture was never reached once its take was over. */
export function unreached({ tag }: Still, take: string, marks: Track['marks'], seconds: number) {
  if (startOf(tag, marks) === undefined) return missing(tag, take, marks);
  return new Error(`${attribute(tag, 'id') ?? take} runs past ${take}, which is ${seconds.toFixed(1)}s long.`);
}

/** The edit with each shot starting where its moment now is. Throws when a shot's moment is gone, or runs past its take. */
export function inStep(html: string, tracks: Record<string, Track>): string {
  return html.replace(SHOT, tag => {
    const take = takeOf(tag);
    const track = take && tracks[take];
    if (!track) return tag;
    const shot = attribute(tag, 'id') ?? take;
    const start = startOf(tag, track.marks);
    if (start === undefined) throw missing(tag, take, track.marks);
    if (attribute(tag, 'data-from') !== undefined) {
      const set = ` data-media-start="${start}"`;
      tag = attribute(tag, 'data-media-start') === undefined ? tag.replace(/\s*\/?>$/, `${set}>`) : tag.replace(/\sdata-media-start="[^"]*"/, set);
    }
    const end = start + Number(attribute(tag, 'data-duration') ?? 0);
    const length = track.pointer.length / track.fps;
    if (end > length + 0.05) throw new Error(`${shot} runs to ${end.toFixed(1)}s of ${take}, which is ${length.toFixed(1)}s long.`);
    return tag;
  });
}

/** An edit's page as its dark version is made from it: marked, so what the edit draws itself can answer with `[data-theme='dark']`. */
export const inDark = (html: string) => html.replace(/<html\b/, '<html data-theme="dark"');
