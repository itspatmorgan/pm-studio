// A record on its way to the player or off it. It is the player's own record, drawn somewhere else in the room, so that
// nothing changes when it lands. Places are in the photograph: 0 to 1 across and down, sizes against its height.
import type { Disc } from '../_data/records';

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

/** The button's own record, on its way behind the sleeve it belongs in as the records go up on the wall. */
export type Slip = {
  disc: Disc;
  /** Where it was, and how far round. Not there until it is out of the button as far as it comes. */
  from?: Place & { turn: number };
  began: number;
};
const SLIPS = 1.15;
/** How much of it shows under the button when your hand is on it: enough to see its label, and to hide the rest of it behind. */
const SHOWS = 0.64;
/** Where it is while it waits, `out` of the way out, under a button whose lower edge is at `v`. */
export const peeking = (u: number, v: number, r: number, out: number): Place => ({ u, v: v - r + 2 * r * SHOWS * out, r });

/** Where that one is now, with its sleeve hanging at `to`. It drops clear of the button first, and then grows into its place. */
export function slipped({ began }: Slip, from: Place & { turn: number }, to: Place, now: number) {
  const t = between((now - began) / 1000 / SLIPS);
  const out = smooth(t / 0.55);
  const over = smooth((t - 0.08) / 0.92);
  return {
    u: mix(from.u, to.u, over),
    v: mix(from.v, to.v, over) + from.r * 0.7 * out * (1 - over),
    r: mix(from.r, to.r, over),
    turn: from.turn * (1 - over),
    done: t >= 1,
  };
}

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
