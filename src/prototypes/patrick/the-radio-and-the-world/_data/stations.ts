import mix from '../hosted-media/stems/mix.m4a';
import reverb from '../hosted-media/stems/return-reverb.m4a';

/** One place on the dial that plays. `by` says whose version it is, and the radio always says so. */
export type Station = { id: string; name: string; by: 'patrick' | 'lyria'; says: string; at: number; src: string };

/** Where things sit on the dial, from 0 at its left end to 1 at its right. Stations are added here. */
export const STATIONS: Station[] = [
  { id: 'original', name: 'Ocean of Memories', by: 'patrick', says: 'Patrick’s original', at: 0.46, src: mix },
];

/** Between stations: the song's own reverb, alone and far off, as if the same broadcast were arriving from another country. */
export const FAR_OFF = { at: 0.79, src: reverb };
/** And a keyed carrier, spelling the maker's name. */
export const CARRIER = { at: 0.17, spells: 'UNKNOWN ARTS' };

/** Where the needle rests when the radio is first switched on: just off the station, so it's heard through the static. */
export const RESTS_AT = 0.418;
