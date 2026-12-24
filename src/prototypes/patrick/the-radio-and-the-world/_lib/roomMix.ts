// Every setting of the room's sound: what it is called, how far it goes, and where it starts. The values live in one
// file, _sound/room.json, which the Gallery plays with and the Sound Board edits. To change the sound from the file,
// change only the numbers you mean to, within these limits; the board shows the change while it plays.
export const PARAMS = {
  // The room before a record is on: a recording of a museum hall.
  'room.level': { group: 'room', label: 'Level', unit: 'dB', min: -40, max: 6, step: 0.5, plain: -2 },
  'room.direct': { group: 'room', label: 'Direct', unit: '%', min: 0, max: 100, step: 1, plain: 45 },
  'room.lowCut': { group: 'room', label: 'Low cut', unit: 'Hz', min: 20, max: 800, step: 5, plain: 20 },
  'room.highCut': { group: 'room', label: 'High cut', unit: 'Hz', min: 1000, max: 20000, step: 100, plain: 20000 },
  // The reverb the room's sound is played into.
  'reverb.amount': { group: 'reverb', label: 'Amount', unit: '%', min: 0, max: 100, step: 1, plain: 50 },
  'reverb.size': { group: 'reverb', label: 'Length', unit: 's', min: 0.5, max: 8, step: 0.1, plain: 3.5 },
  // The echo off the far wall.
  'echo.amount': { group: 'echo', label: 'Amount', unit: '%', min: 0, max: 100, step: 1, plain: 30 },
  'echo.time': { group: 'echo', label: 'Time', unit: 'ms', min: 50, max: 900, step: 5, plain: 310 },
  'echo.repeats': { group: 'echo', label: 'Repeats', unit: '%', min: 0, max: 80, step: 1, plain: 32 },
  'echo.tone': { group: 'echo', label: 'Tone', unit: 'Hz', min: 400, max: 8000, step: 50, plain: 1800 },
  // What happens to the room's sound when a record goes on and comes off.
  'handover.fadeOut': { group: 'handover', label: 'Fade out', unit: 's', min: 0.5, max: 12, step: 0.1, plain: 2.5 },
  'handover.under': { group: 'handover', label: 'Left under the record', unit: '%', min: 0, max: 50, step: 1, plain: 0 },
  'handover.fadeIn': { group: 'handover', label: 'Fade back in', unit: 's', min: 0.5, max: 12, step: 0.1, plain: 4 },
  // The record itself: its instruments, and the reverb and echo that were recorded with it.
  'record.dry': { group: 'record', label: 'Instruments', unit: '%', min: 0, max: 150, step: 1, plain: 90 },
  'record.reverb': { group: 'record', label: 'Its reverb', unit: '%', min: 0, max: 200, step: 1, plain: 120 },
  'record.echo': { group: 'record', label: 'Its echo', unit: '%', min: 0, max: 200, step: 1, plain: 100 },
} as const;
export type Param = keyof typeof PARAMS;
export type RoomMix = Record<Param, number>;
export const KEYS = Object.keys(PARAMS) as Param[];
export const GROUPS = [
  { id: 'room', name: 'Room sound', about: 'People in a museum hall, before a record is on' },
  { id: 'reverb', name: 'Reverb', about: 'The room it is played into' },
  { id: 'echo', name: 'Echo', about: 'Off the far wall' },
  { id: 'handover', name: 'Handover', about: 'When the record goes on and comes off' },
  { id: 'record', name: 'The record', about: 'Ocean of Memories' },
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
