// Every recording the street plays (background/tile-history.md says where each comes from), and when it belongs.
import morning from '../hosted-media/sounds/morning.m4a';
import evening from '../hosted-media/sounds/evening.m4a';
import quarter from '../hosted-media/sounds/quarter.m4a';
import hour from '../hosted-media/sounds/hour.m4a';
import tram from '../hosted-media/sounds/tram.m4a';
import flute from '../hosted-media/sounds/flute.m4a';
import bird1 from '../hosted-media/sounds/bird-1.m4a';
import bird2 from '../hosted-media/sounds/bird-2.m4a';
import bird3 from '../hosted-media/sounds/bird-3.m4a';
import guitar1 from '../hosted-media/sounds/guitar-1.m4a';
import guitar2 from '../hosted-media/sounds/guitar-2.m4a';
import guitar3 from '../hosted-media/sounds/guitar-3.m4a';
import kiln from '../hosted-media/sounds/kiln.m4a';
import tileScrape from '../hosted-media/sounds/tile-scrape.wav';
import tileLift from '../hosted-media/sounds/tile-lift.wav';
import tileSet1 from '../hosted-media/sounds/tile-set-1.wav';
import tileSet2 from '../hosted-media/sounds/tile-set-2.wav';
import clink1 from '../hosted-media/sounds/clink-1.wav';
import clink2 from '../hosted-media/sounds/clink-2.wav';
import brush1 from '../hosted-media/sounds/brush-1.wav';
import brush2 from '../hosted-media/sounds/brush-2.wav';
import brush3 from '../hosted-media/sounds/brush-3.wav';
import brush4 from '../hosted-media/sounds/brush-4.wav';
import brush5 from '../hosted-media/sounds/brush-5.wav';
import type { Bed, Scene, SoundId } from '../_lib/soundMix';

export const BEDS: Record<Bed, string> = { morning, evening };

export const SOUNDS: Record<SoundId, string> = {
  'bird-1': bird1, 'bird-2': bird2, 'bird-3': bird3, quarter, hour, tram, flute, 'guitar-1': guitar1, 'guitar-2': guitar2, 'guitar-3': guitar3,
  'tile-scrape': tileScrape, 'tile-lift': tileLift, 'tile-set-1': tileSet1, 'tile-set-2': tileSet2, 'clink-1': clink1, 'clink-2': clink2,
  'brush-1': brush1, 'brush-2': brush2, 'brush-3': brush3, 'brush-4': brush4, 'brush-5': brush5, kiln,
};

/** Moments, with how loud each sits against the bed, when it belongs, and whether it carries to the lookout. */
export const MOMENTS: { id: string; sounds: SoundId[]; gain: number; scenes: Scene[]; carries?: true }[] = [
  { id: 'birdsong', sounds: ['bird-1', 'bird-2', 'bird-3'], gain: 0.32, scenes: ['day'], carries: true },
  { id: 'quarter bells', sounds: ['quarter'], gain: 0.6, scenes: ['day', 'evening', 'night'], carries: true },
  { id: 'tram', sounds: ['tram'], gain: 0.6, scenes: ['day', 'evening'] },
  { id: 'knife sharpener', sounds: ['flute'], gain: 0.12, scenes: ['day'] },
  { id: 'hour bells', sounds: ['hour'], gain: 0.55, scenes: ['evening', 'night'], carries: true },
];

/**
 * Someone plays the guitar down the street, in every light. They have one spot, counted in houses as the
 * street's position is, so you can walk up to them. It's a phrase and then a rest, never a whole song.
 */
export const PHRASES: SoundId[] = ['guitar-1', 'guitar-2', 'guitar-3'];

/**
 * Between phrases the player keeps a hand on the strings: a chord or a short run, let ring, quieter and further into the
 * reverb than a phrase, with the street still up around it. Each is a stretch of a phrase that starts on its own
 * note and rings out before the next, measured from the recordings, in seconds.
 */
export const FILLS: { id: SoundId; from: number; seconds: number }[] = [
  { id: 'guitar-3', from: 0, seconds: 4.3 },
  { id: 'guitar-3', from: 4.35, seconds: 4.3 },
  { id: 'guitar-2', from: 5.35, seconds: 2.7 },
  { id: 'guitar-2', from: 13.48, seconds: 2.75 },
];

export const BRUSHES: SoundId[] = ['brush-1', 'brush-2', 'brush-3', 'brush-4', 'brush-5'];
export const SETS: SoundId[] = ['tile-set-1', 'tile-set-2'];
export const CLINKS: SoundId[] = ['clink-1', 'clink-2'];
export const TOUCH: SoundId[] = ['tile-scrape', 'tile-lift', ...SETS, ...CLINKS, ...BRUSHES];
