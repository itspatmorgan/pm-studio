import type { Layer } from '../_lib/soundMix';

export const TAGS = ['Static', 'Click', 'Too loud', 'Too quiet', 'Harsh', 'Muffled', 'Wrong mood', 'Keep this'];

/** One note on the sound, as _functions/save-sound-note.ts keeps it in _sound/notes/<id>.json. */
export type SoundNote = {
  /** note-<when it was made, in milliseconds>. */
  id: string;
  /** Which take it's on (_lib/soundTake.ts), and which layer, or the whole mix. */
  take: string;
  layer: Layer | 'mix';
  /** In seconds into the take. */
  from: number;
  to: number;
  tags: string[];
  text: string;
  /** Removed notes stay in the folder, out of sight. */
  status: 'open' | 'done' | 'removed';
  /** What was changed because of it. */
  reply: string;
  /** The recordings it falls on, and how far into each, in seconds. */
  sounds: { sound: string; at: number }[];
};

const files = import.meta.glob<SoundNote>('../_sound/notes/*.json', { eager: true, import: 'default' });
export const SOUND_NOTES = Object.values(files);
