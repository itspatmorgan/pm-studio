// What an edit says about its footage, read from its index.html: the takes it's cut from, and where each shot starts in one.
// A shot that names a moment (data-from="tiles+0.5") is kept in step with the take's marks, so filming again never means
// finding every cut again by hand. Plain text in, plain text out.
import type { Track } from './take.ts';

const SHOT = /<video\b[^>]*>/g;
const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const takeOf = (tag: string) => /^assets\/footage\/([\w-]+)\.mp4$/.exec(attribute(tag, 'src') ?? '')?.[1];

/** The takes an edit is cut from, each once. */
export const takesOf = (html: string) => [...new Set([...html.matchAll(SHOT)].flatMap(([tag]) => takeOf(tag) ?? []))];

/** The edit with each shot starting where its moment now is. Throws when a shot's moment is gone, or runs past its take. */
export function inStep(html: string, tracks: Record<string, Track>): string {
  return html.replace(SHOT, tag => {
    const take = takeOf(tag);
    const track = take && tracks[take];
    if (!track) return tag;
    const shot = attribute(tag, 'id') ?? take;
    let start = Number(attribute(tag, 'data-media-start') ?? 0);
    const from = attribute(tag, 'data-from');
    if (from !== undefined) {
      const [, label, later] = /^(.+?)(?:\+(\d+(?:\.\d+)?))?$/.exec(from) ?? [];
      const mark = track.marks.find(m => m.label === label);
      if (!mark) throw new Error(`${shot} starts from “${label}”, which ${take} doesn't mark. It marks ${track.marks.map(m => m.label).join(', ') || 'nothing'}.`);
      start = Math.round(mark.t + Number(later ?? 0) * 1000) / 1000;
      const set = ` data-media-start="${start}"`;
      tag = attribute(tag, 'data-media-start') === undefined ? tag.replace(/\s*\/?>$/, `${set}>`) : tag.replace(/\sdata-media-start="[^"]*"/, set);
    }
    const end = start + Number(attribute(tag, 'data-duration') ?? 0);
    const length = track.pointer.length / track.fps;
    if (end > length + 0.05) throw new Error(`${shot} runs to ${end.toFixed(1)}s of ${take}, which is ${length.toFixed(1)}s long.`);
    return tag;
  });
}
