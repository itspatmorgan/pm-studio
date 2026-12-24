// A record on its way to the player or off it. It is the player's own record, drawn somewhere else in the room, so that
// nothing changes when it lands. Places are in the photograph: 0 to 1 across and down, sizes against its height.
import type { Disc } from '../_records/record';

/** The platter, and the records standing under it. */
export const PLATTER = { u: 0.36, v: 0.5233, r: 0.0279 };
const STANDING = { u: 0.36, v: 0.703, r: 0.0279 };
/** The tops of the records in the shelf: below this line, one of them is still among the rest. */
const TOPS = 0.6745;

export type Place = { u: number; v: number; r: number };
export type Flight = {
  disc: Disc;
  /** Where it starts, or where it goes when it is on its way off. */
  from: Place;
  /** What it comes out of the top of, if anything: how far down the photograph that edge is. */
  edge: number | null;
  off: boolean;
  began: number;
  /** How long it takes, in seconds. */
  takes: number;
};

/** Out of a sleeve or out of your hands, across the room. */
export const across = (disc: Disc, from: Place, edge: number | null): Flight => ({ disc, from, edge, off: false, began: performance.now(), takes: 2.1 });
/** Up out of the shelf under the player, or back down into it. */
export const fromShelf = (disc: Disc): Flight => ({ disc, from: STANDING, edge: TOPS, off: false, began: performance.now(), takes: 1.5 });
export const toShelf = (disc: Disc): Flight => ({ disc, from: STANDING, edge: TOPS, off: true, began: performance.now(), takes: 1.25 });

/** How much of the button's own record shows under it when your hand is on it: only its edge, so it hardly has to move. */
const SHOWS = 0.3;
/** Where it is, `out` of the way out, under a button whose lower edge is at `v`. It waits far enough up to hide its shadow too. */
export const peeking = (u: number, v: number, r: number, out: number): Place => ({ u, v: v - r * 1.3 + r * (0.3 + 2 * SHOWS) * out, r });

const between = (x: number) => Math.min(1, Math.max(0, x));
/** Starts and ends at rest, with no jolt at either end. */
const smooth = (x: number) => {
  const t = between(x);
  return t * t * t * (t * (6 * t - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where one is now: its place, how far it stands off the wall, how far it still has to turn, and the edge it is behind. */
export function flown(flight: Flight, now: number) {
  let t = between((now - flight.began) / 1000 / flight.takes);
  const done = t >= 1;
  if (flight.off) t = 1 - t;
  const { from, edge } = flight;
  // Straight up out of what holds it, and only then across.
  const climb = edge === null ? 0 : Math.max(0, from.v + from.r * 1.1 - edge);
  const up = smooth(t / 0.42);
  const over = edge === null ? smooth(t) : smooth((t - 0.2) / 0.8);
  const arc = Math.sin(Math.PI * over);
  const u = mix(from.u, PLATTER.u, over);
  const v = mix(from.v - climb * up, PLATTER.v, over) - 0.035 * arc * Math.min(1, Math.abs(from.u - PLATTER.u) * 5);
  const lift = Math.min(1, up + (edge === null ? 1 : 0)) * (1 - smooth((over - 0.55) / 0.45));
  return { u, v, r: mix(from.r, PLATTER.r, over) * (1 + 0.1 * arc), lift, turn: 1.9 * (1 - over), edge: edge !== null && t < 0.42 ? edge : 9, done };
}
