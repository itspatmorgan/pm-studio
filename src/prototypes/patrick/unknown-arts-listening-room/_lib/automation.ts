// The mix, as it moves. Every record comes with its own fader moves, one set for each instrument, and they are the only
// thing that changes the room while it plays (the building itself, for a record that has a place, keeps the film's marks instead: _lib/place.ts): whatever happens to the light, you can see a fader doing it. Take hold of
// one and what you do is kept on top of the move, so the song still rises and rests, by your measure.
import { EVERY, type Disc } from '../_records/record';

/** What you have done to a fader: 0 leaves it as Patrick mixed it, -1 is all the way down, 1 all the way up. */
export type Fader = { trim: number; off: boolean };
export type Faders = Record<string, Fader>;
export const ROOM = 'room';
const PLAIN: Fader = { trim: 0, off: false };

/** Where the moves run, along the length of a fader: resting, and playing in full. There is always room to go further. */
const REST = 0.48;
const FULL = 0.75;
/** The room's own fader stands still until you move it: it is in the middle, with the space the song
 * was mixed in. Up opens the skylight and the walls draw back; down shuts it and they close in. */
const SKY = 0.5;

const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));

export const plainFaders = (record: Disc): Faders => Object.fromEntries([...record.desk.channels, { id: ROOM }].map(({ id }) => [id, PLAIN]));
export const isPlain = (faders: Faders) => Object.values(faders).every(({ trim, off }) => trim === 0 && !off);

/** Where the record's own move has a fader at a moment of the song, 0 to 1. */
export function moved(record: Disc, id: string, at: number) {
  if (id === ROOM) return SKY;
  const curve = record.desk.channels.find(channel => channel.id === id)!.moves;
  const x = clamp(at / EVERY, 0, curve.length - 1);
  const i = Math.floor(x);
  const here = curve[i]!;
  return REST + (FULL - REST) * (here + ((curve[i + 1] ?? here) - here) * (x - i));
}
/** Where the fader is, with your hand in it. */
export const stands = (move: number, trim: number) => (trim < 0 ? move * (1 + trim) : move + (1 - move) * trim);
/** What you have done, if the fader is there. */
export const trimTo = (move: number, there: number) => clamp(there < move ? there / move - 1 : (there - move) / (1 - move), -1, 1);

/** How much of its part of the room a fader is holding up: 1 while its instrument plays in full, and a third more at the top. */
export function holding(record: Disc, faders: Faders, id: string, at: number) {
  const fader = faders[id];
  return !fader || fader.off ? 0 : stands(moved(record, id, at), fader.trim) / FULL;
}
/** How loud it is, beside how it was mixed. The song's own moves are already in the recording, so only yours are here. */
export function loudness(faders: Faders, id: string) {
  const fader = faders[id];
  if (!fader) return 1;
  return fader.off ? 0 : (fader.trim < 0 ? 1 + fader.trim : 1 + 0.25 * fader.trim) ** 2;
}
/** The room round the music: `near` is 1 as it is and 0 closed right in, `far` how far its walls have moved back. */
export function roomed(faders: Faders) {
  const fader = faders[ROOM];
  if (!fader) return { near: 1, far: 0 };
  return fader.off ? { near: 0, far: 0 } : { near: Math.min(1, 1 + fader.trim), far: Math.max(0, fader.trim) ** 0.65 };
}
