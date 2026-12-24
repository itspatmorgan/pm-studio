import { CARRIER, FAR_OFF, STATIONS, type Station } from '../_data/stations';

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** How well something at `at` comes in with the needle at `tune`: 1 across its `flat` middle, 0 from `width` away. */
export const reception = (tune: number, at: number, width = 0.045, flat = 0.006) => 1 - smooth(flat, width, Math.abs(tune - at));

export type Heard = {
  /** The nearest station, how well it comes in, and how far off the needle is (signed). */
  station: Station;
  strength: number;
  off: number;
  carrier: number;
  farOff: number;
  /** What the tuning eye shows: the strongest thing on the air here. */
  eye: number;
};

export function heardAt(tune: number): Heard {
  let station = STATIONS[0]!;
  for (const s of STATIONS) if (Math.abs(tune - s.at) < Math.abs(tune - station.at)) station = s;
  const strength = reception(tune, station.at);
  const carrier = reception(tune, CARRIER.at, 0.03, 0.004);
  const farOff = reception(tune, FAR_OFF.at, 0.05, 0.008);
  return { station, strength, off: tune - station.at, carrier, farOff, eye: Math.max(strength, carrier * 0.55, farOff * 0.4) };
}

export const clampTune = (t: number) => clamp(t);
