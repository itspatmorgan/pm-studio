// The records on the shelf. The room is the same whatever is playing; what is here belongs to the record: its sound, its
// sleeve, and what the room does while it plays. To add one, put its mix in hosted-media/records/ and describe it here.
import noir from '../hosted-media/records/noir.m4a';
import childsPlay from '../hosted-media/records/childs-play.m4a';
import noirFilm from '../hosted-media/films/noir.mp4';
import oceanCover from '../hosted-media/covers/fronts/ocean.jpg';
import noirCover from '../hosted-media/covers/fronts/noir.jpg';
import childsPlayCover from '../hosted-media/covers/fronts/childs-play.jpg';
import { FILM, LOOP } from './flood';

export type RecordId = 'ocean' | 'noir' | 'childs-play';
export type Disc = {
  id: RecordId;
  title: string;
  /** The front of its sleeve. */
  cover: string;
  /** How long it plays, in seconds. */
  seconds: number;
  length: string;
  /** Its whole mix, played once through. Without one it is played from its parts, round and round (_lib/stems.ts). */
  src?: string;
  /** Brings it level with the others: they are all heard about as loud. */
  gain: number;
  /** What it does to the room: sinks it under water, turns it into a wet night in a film noir, or catches the end of the day. */
  light: 'water' | 'blinds' | 'sun';
  /** What the projector throws while it plays, as long as the record or stretched to it. `tint` is the colour of its greys. */
  film?: { src: string; seconds: number; tint: [number, number, number]; credit: string };
  /** How much of the daylight is left while it plays, 0 to 1. */
  day: number;
  /** The colour of the label in the middle of the record. */
  label: [number, number, number];
  /** What is played on it, for the back of the sleeve. */
  played: string;
  /** For someone who can't see the room. */
  room: string;
};

export const RECORDS: Disc[] = [
  {
    id: 'ocean',
    title: 'Ocean of Memories',
    cover: oceanCover,
    seconds: LOOP,
    length: 'The first minute',
    gain: 1,
    light: 'water',
    film: { ...FILM, tint: [1.06, 0.98, 0.86], credit: 'The film is This Charming Couple (1950), public domain, from the Prelinger Archives.' },
    day: 0,
    label: [1, 1, 1],
    played: 'Upright piano, guitar, strings, slapped bass, percussion',
    room: 'A listening room at night, as if under the sea: everything blue and green, with rippling light moving slowly over the walls and the floor, and candles burning warm in the far corner. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman, long ago.',
  },
  {
    id: 'noir',
    title: 'Noir',
    cover: noirCover,
    seconds: 165.5,
    length: '2:45',
    src: noir,
    gain: 0.82,
    light: 'blinds',
    film: {
      src: noirFilm,
      seconds: 165.5,
      tint: [0.98, 1, 1.03],
      credit: 'The film is cut from The Big Combo (1955) and He Walked by Night (1948), both photographed by John Alton, both in the public domain.',
    },
    day: 0,
    label: [0.78, 0.2, 0.14],
    played: 'Trumpet, clarinet, bells, keys, bass, 808, drums',
    room: 'A listening room very late on a wet night, nearly black. A streetlight behind you lays the stripes of a venetian blind across the olive tree and the records. A projector throws old film noir onto the wall through drifting smoke: a city at night, a man in a hat, a woman stepping out of the fog. Rain runs down the tall window, and a red neon sign outside glows through it onto the curtain and the floor. Candles burn low in the corner, and a record turns on the wall-mounted player.',
  },
  {
    id: 'childs-play',
    title: 'Child’s Play',
    cover: childsPlayCover,
    seconds: 216,
    length: '3:36',
    src: childsPlay,
    gain: 1,
    light: 'sun',
    day: 0.5,
    label: [1, 0.76, 0.2],
    played: 'Keys, pad, lead synth, two synth arps, bass, percussion',
    room: 'A listening room at the end of a sunny day: low golden light comes through a window behind you and lies across the wall, with the turning shadows of a hanging mobile in it, some of them red, yellow and blue. A record turns on the wall-mounted player.',
  },
];
