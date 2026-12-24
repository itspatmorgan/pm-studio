// The records on the shelf. The room is the same whatever is playing; what is here belongs to the record: its sound, its
// sleeve, and what the room does while it plays. To add one, put its mix in hosted-media/records/ and describe it here.
import noir from '../hosted-media/records/noir.m4a';
import childsPlay from '../hosted-media/records/childs-play.m4a';
import { LOOP } from './flood';

export type RecordId = 'ocean' | 'noir' | 'childs-play';
export type Disc = {
  id: RecordId;
  title: string;
  /** How long it plays, in seconds. */
  seconds: number;
  length: string;
  /** Its whole mix, played once through. Without one it is played from its parts, round and round (_lib/stems.ts). */
  src?: string;
  /** Brings it level with the others: they are all heard about as loud. */
  gain: number;
  /** What it does to the room: throws a film, lets a streetlight in through the blinds, or catches the end of the day. */
  light: 'film' | 'blinds' | 'sun';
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
    seconds: LOOP,
    length: 'The first minute',
    gain: 1,
    light: 'film',
    day: 0,
    label: [1, 1, 1],
    played: 'Upright piano, guitar, strings, slapped bass, percussion',
    room: 'A listening room at night: candles burning in the far corner, Persian rugs on the floor, moonlight from the window. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman, long ago.',
  },
  {
    id: 'noir',
    title: 'Noir',
    seconds: 165.5,
    length: '2:45',
    src: noir,
    gain: 0.82,
    light: 'blinds',
    day: 0,
    label: [0.78, 0.2, 0.14],
    played: 'Trumpet, clarinet, bells, keys, bass, 808, drums',
    room: 'A listening room late on a wet night: candles burning in the far corner, a record turning on the wall-mounted player. A streetlight outside lays the stripes of a venetian blind across the wall. Now and then a car passes, and its headlights carry the stripes slowly round the room.',
  },
  {
    id: 'childs-play',
    title: 'Child’s Play',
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
