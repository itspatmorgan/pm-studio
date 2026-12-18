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
import guitarra1 from '../hosted-media/sounds/guitarra-1.m4a';
import guitarra2 from '../hosted-media/sounds/guitarra-2.m4a';
import guitarra3 from '../hosted-media/sounds/guitarra-3.m4a';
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
  'guitarra-1': guitarra1, 'guitarra-2': guitarra2, 'guitarra-3': guitarra3,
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
 * Someone plays down the street, in every light. They have one spot, counted in houses as the street's position is,
 * so you can walk up to them. It's a phrase and then a long rest, never a whole song. They take turns between a
 * classical guitar and a Portuguese guitarra, so no motif comes round too soon.
 */
export const PHRASES: SoundId[] = ['guitar-1', 'guitarra-1', 'guitar-2', 'guitarra-2', 'guitar-3', 'guitarra-3'];

export const BRUSHES: SoundId[] = ['brush-1', 'brush-2', 'brush-3', 'brush-4', 'brush-5'];
export const SETS: SoundId[] = ['tile-set-1', 'tile-set-2'];
export const CLINKS: SoundId[] = ['clink-1', 'clink-2'];
export const TOUCH: SoundId[] = ['tile-scrape', 'tile-lift', ...SETS, ...CLINKS, ...BRUSHES];
