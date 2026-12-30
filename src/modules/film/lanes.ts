// What the timeline draws from what plays when: its rows, and the times marked along the top. Plain data in, plain data out.
import type { Shown } from './film.ts';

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

export type Row = { name: string; clips: Shown[] };
/** Shots share a row until two show at once, as they do while one becomes the next, and then take turns. Each sound has a row of its
 *  own, however often it plays. */
export function rowsOf(clips: Shown[]): { shots: Row[]; sounds: Row[] } {
  const inOrder = [...clips].sort((a, b) => a.at - b.at);
  const shots: Row[] = [];
  for (const clip of inOrder) {
    if (clip.kind !== 'Video') continue;
    const row = shots.find(({ clips: before }) => before.at(-1)!.at + before.at(-1)!.length <= clip.at + 0.001);
    if (row) row.clips.push(clip);
    else shots.push({ name: shots.length ? `Shots ${shots.length + 1}` : 'Shots', clips: [clip] });
  }
  const sounds = groupsOf(inOrder.filter(({ kind }) => kind === 'Audio'), nameOf).map(([name, all]) => ({ name, clips: all }));
  return { shots, sounds };
}

const STEPS = [0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
/** The times to mark, far enough apart to read at `scale` pixels a second. */
export function ticksOf(length: number, scale: number, apart = 64) {
  const step = STEPS.find(each => each * scale >= apart) ?? STEPS.at(-1)!;
  return Array.from({ length: Math.floor(length / step + 0.001) + 1 }, (_, i) => Math.round(i * step * 100) / 100);
}
/** A time along the top: `4s`, `0.25s`, and `1:05` from a minute on. */
export const clock = (seconds: number) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}${seconds % 1 ? `.${String(seconds % 1).slice(2, 4)}` : ''}`);
