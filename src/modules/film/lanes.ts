// What the timeline draws from what plays when: its rows, and the times marked along the top. Plain data in, plain data out.
import type { Shown } from './video.ts';

/** `-` and a number at the end are which of several recordings of the same thing it is. */
export const nameOf = (clip: Shown) => {
  if (clip.called) return clip.called;
  const plain = (clip.kind === 'Audio' ? clip.name.replace(/-\d+$/, '') : clip.name).replace(/[-_]+/g, ' ');
  return plain.charAt(0).toUpperCase() + plain.slice(1);
};

/** What shares a name, in the order the names come up. */
export function groupsOf<T>(all: T[], name: (each: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const each of all) groups.set(name(each), [...(groups.get(name(each)) ?? []), each]);
  return [...groups];
}

/** Which row each of these goes on, from where it begins and ends: the first with room for it, so what overlaps takes turns. */
export function lanesOf(all: { from: number; to: number }[]): number[] {
  const ends: number[] = [];
  const lanes = new Array<number>(all.length);
  for (const [i, { from, to }] of [...all.entries()].sort(([, a], [, b]) => a.from - b.from)) {
    const free = ends.findIndex(end => end <= from + 0.001);
    const lane = free < 0 ? ends.length : free;
    ends[lane] = to;
    lanes[i] = lane;
  }
  return lanes;
}

const LETTER = 6.2;
/** Where a bar's name goes, in pixels: in it when it fits, or else after it, or before it when the video ends there. `from` and `to` are
 *  the room the two take together. `first` is how wide the part that would hold it is. */
export function labelled(name: string, { left, width, first = width }: { left: number; width: number; first?: number }, edge: number) {
  const room = Math.ceil(name.length * LETTER) + 18;
  if (first >= room) return { at: 'in' as const, from: left, to: left + width };
  if (left + width + room <= edge || left < room) return { at: 'after' as const, from: left, to: left + width + room };
  return { at: 'before' as const, from: left - room, to: left + width };
}

const STEPS = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
/** The times to mark, far enough apart to read at `scale` pixels a second. */
export function ticksOf(length: number, scale: number, apart = 64) {
  const step = STEPS.find(each => each * scale >= apart) ?? STEPS.at(-1)!;
  return Array.from({ length: Math.floor(length / step + 0.001) + 1 }, (_, i) => Math.round(i * step * 100) / 100);
}
/** A time along the top: `4s`, `0.25s`, and `1:05` from a minute on. */
export const clock = (seconds: number) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}${seconds % 1 ? `.${String(seconds % 1).slice(2, 4)}` : ''}`);
