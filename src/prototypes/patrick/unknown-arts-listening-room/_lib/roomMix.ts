// Every setting of the room's sound: what it is called, how far it goes, and where it starts. The values live in one
// file, _sound/room.json, which the Listening Room plays with and Sound Design edits. To change the sound from the file,
// change only the numbers you mean to, within these limits; the board shows the change while it plays.
export const PARAMS = {
  // The room before a record is on: a recording of a museum hall.
  'room.level': { group: 'room', label: 'Level', unit: 'dB', min: -40, max: 6, step: 0.5, plain: -2 },
  'room.direct': { group: 'room', label: 'Direct', unit: '%', min: 0, max: 100, step: 1, plain: 58 },
  'room.lowCut': { group: 'room', label: 'Low cut', unit: 'Hz', min: 20, max: 800, step: 5, plain: 20 },
  'room.highCut': { group: 'room', label: 'High cut', unit: 'Hz', min: 1000, max: 20000, step: 100, plain: 9000 },
  // The room's one reverb. The hall and the record are both played into it, each by its own amount.
  'reverb.amount': { group: 'reverb', label: 'Hall into it', unit: '%', min: 0, max: 100, step: 1, plain: 34 },
  'reverb.size': { group: 'reverb', label: 'Length', unit: 's', min: 0.5, max: 8, step: 0.1, plain: 0.7 },
  'reverb.tone': { group: 'reverb', label: 'Tone', unit: 'Hz', min: 500, max: 16000, step: 100, plain: 4500 },
  // The echo off the far wall, which both are played into as well.
  'echo.amount': { group: 'echo', label: 'Hall into it', unit: '%', min: 0, max: 100, step: 1, plain: 8 },
  'echo.time': { group: 'echo', label: 'Time', unit: 'ms', min: 50, max: 900, step: 5, plain: 120 },
  'echo.repeats': { group: 'echo', label: 'Repeats', unit: '%', min: 0, max: 80, step: 1, plain: 10 },
  'echo.tone': { group: 'echo', label: 'Tone', unit: 'Hz', min: 400, max: 8000, step: 50, plain: 1400 },
  // What happens to the room's sound when a record goes on and comes off.
  'handover.fadeOut': { group: 'handover', label: 'Fade out', unit: 's', min: 0.5, max: 12, step: 0.1, plain: 2.5 },
  'handover.under': { group: 'handover', label: 'Left under the record', unit: '%', min: 0, max: 50, step: 1, plain: 0 },
  'handover.fadeIn': { group: 'handover', label: 'Fade back in', unit: 's', min: 0.5, max: 12, step: 0.1, plain: 4 },
  'handover.dull': { group: 'handover', label: 'Hall muffled to', unit: 'Hz', min: 300, max: 20000, step: 50, plain: 3500 },
  // The record's place in that room: how much is heard straight from the speakers, how much of the room comes with it,
  // and how it comes forward when the needle goes down.
  'music.direct': { group: 'music', label: 'Direct', unit: '%', min: 0, max: 120, step: 1, plain: 80 },
  'music.reverb': { group: 'music', label: 'Into the reverb', unit: '%', min: 0, max: 100, step: 1, plain: 27 },
  'music.echo': { group: 'music', label: 'Into the echo', unit: '%', min: 0, max: 100, step: 1, plain: 0 },
  'music.first': { group: 'music', label: 'How near at first', unit: '%', min: 0, max: 100, step: 1, plain: 45 },
  'music.arrive': { group: 'music', label: 'Comes forward over', unit: 's', min: 0.5, max: 30, step: 0.5, plain: 10 },
  // Which part of the hall recording is used, in seconds from its start. Pieces cut out of it are kept beside these
  // (`room.cuts` in the file).
  'room.from': { group: 'clip', label: 'Start', unit: 's', min: 0, max: 158.1, step: 0.1, plain: 0 },
  'room.to': { group: 'clip', label: 'End', unit: 's', min: 0, max: 158.1, step: 0.1, plain: 158.1 },
  // The record: each of its parts, and the reverb and echo that were recorded with it.
  'stem.piano': { group: 'stem', label: 'Piano', unit: '%', min: 0, max: 200, step: 1, plain: 90 },
  'stem.guitar': { group: 'stem', label: 'Guitar', unit: '%', min: 0, max: 200, step: 1, plain: 90 },
  'stem.percussion': { group: 'stem', label: 'Percussion', unit: '%', min: 0, max: 200, step: 1, plain: 90 },
  'stem.bass': { group: 'stem', label: 'Bass', unit: '%', min: 0, max: 200, step: 1, plain: 90 },
  'stem.strings': { group: 'stem', label: 'Strings', unit: '%', min: 0, max: 200, step: 1, plain: 90 },
  'stem.reverb': { group: 'stem', label: 'Reverb return', unit: '%', min: 0, max: 200, step: 1, plain: 100 },
  'stem.delay': { group: 'stem', label: 'Delay return', unit: '%', min: 0, max: 200, step: 1, plain: 100 },
} as const;
export type Param = keyof typeof PARAMS;
export type RoomMix = Record<Param, number>;
export const KEYS = Object.keys(PARAMS) as Param[];
export const GROUPS = [
  { id: 'room', name: 'Room sound', about: 'People in a museum hall, before a record is on' },
  { id: 'reverb', name: 'Reverb', about: 'The one room both are played into' },
  { id: 'echo', name: 'Echo', about: 'Off the far wall' },
  { id: 'handover', name: 'Handover', about: 'What the hall does when the record goes on and comes off' },
  { id: 'music', name: 'Record in the room', about: 'How the record sits in the same space' },
] as const;

/** A whole mix from whatever was given: anything missing or out of range is put at its starting value. */
export function whole(given: unknown): RoomMix {
  const from = (given && typeof given === 'object' ? given : {}) as Record<string, unknown>;
  return Object.fromEntries(
    KEYS.map(key => {
      const { min, max, plain } = PARAMS[key];
      const value = from[key];
      return [key, typeof value === 'number' && value >= min && value <= max ? Math.round(value * 100) / 100 : plain];
    }),
  ) as RoomMix;
}
export const gain = (dB: number) => 10 ** (dB / 20);

/** A piece taken out of the hall recording: where it starts and ends, in seconds. */
export type Cut = [number, number];
/** How long the hall recording is. */
export const HALL_SECONDS = PARAMS['room.to'].max;
/** The cuts from whatever was given: only real ones, in order, none overlapping. */
export function cutsOf(given: unknown): Cut[] {
  const list = (given && typeof given === 'object' ? (given as Record<string, unknown>)['room.cuts'] : null) ?? [];
  if (!Array.isArray(list)) return [];
  const real = list
    .filter((cut): cut is Cut => Array.isArray(cut) && typeof cut[0] === 'number' && typeof cut[1] === 'number' && cut[0] >= 0 && cut[1] <= HALL_SECONDS && cut[1] - cut[0] >= 0.05)
    .map(([a, b]): Cut => [Math.round(a * 100) / 100, Math.round(b * 100) / 100])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 60);
  const joined: Cut[] = [];
  for (const cut of real) {
    const last = joined[joined.length - 1];
    if (last && cut[0] <= last[1]) last[1] = Math.max(last[1], cut[1]);
    else joined.push([...cut]);
  }
  return joined;
}
/** The stretches of the recording that are played, in order: what lies between its start and end, less the cuts. */
export function kept(mix: RoomMix, cuts: Cut[]): Cut[] {
  const from = Math.min(mix['room.from'], mix['room.to']);
  const to = Math.max(mix['room.from'], mix['room.to']);
  const parts: Cut[] = [];
  let at = from;
  for (const [a, b] of cuts) {
    if (b <= at || a >= to) continue;
    if (a - at >= 0.05) parts.push([at, a]);
    at = Math.max(at, b);
  }
  if (to - at >= 0.05) parts.push([at, to]);
  return parts.length ? parts : [[0, HALL_SECONDS]];
}
