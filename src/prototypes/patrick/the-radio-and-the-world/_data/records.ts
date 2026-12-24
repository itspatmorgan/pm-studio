// The records on the shelf. The room is the same whatever is playing; what is here belongs to the record: its sound, its
// sleeve, and what the room does while it plays. To add one, put its mix in hosted-media/records/ and describe it here.
import ocean from '../hosted-media/records/ocean.m4a';
import noir from '../hosted-media/records/noir.m4a';
import childsPlay from '../hosted-media/records/childs-play.m4a';
import oceanFilm from '../hosted-media/films/ocean.mp4';
import childsPlayFilm from '../hosted-media/films/childs-play.mp4';
import noirFilm from '../hosted-media/films/noir.mp4';
import oceanCover from '../hosted-media/covers/fronts/ocean.jpg';
import noirCover from '../hosted-media/covers/fronts/noir.jpg';
import childsPlayCover from '../hosted-media/covers/fronts/childs-play.jpg';
import piano from '../hosted-media/parts/ocean/piano.aac';
import guitar from '../hosted-media/parts/ocean/guitar.aac';
import strings from '../hosted-media/parts/ocean/strings.aac';
import bass from '../hosted-media/parts/ocean/bass.aac';
import percussion from '../hosted-media/parts/ocean/percussion.aac';
import { OCEAN_PRESENCE } from './presence';
import { WORDS } from './words';

export type RecordId = 'ocean' | 'noir' | 'childs-play';
/** A part of the room that an instrument holds up: turn the instrument down and it goes too. */
export type Holds = 'candles' | 'lamp' | 'shine' | 'deep' | 'tide';
/** A song's separate instruments, for its mixing desk. Each carries its own share of the reverb and the delay. */
export type DeskSpec = {
  /** What brings the instruments together up to the level of the finished mix, and how late their files run, in seconds. */
  level: number;
  late: number;
  /** How much of each there is through the song (_data/presence.ts). The room follows it. */
  presence: Record<string, number[]>;
  channels: { id: string; name: string; holds: Holds; what: string; src: string }[];
};
export type Disc = {
  id: RecordId;
  title: string;
  /** The front of its sleeve. */
  cover: string;
  /** How long it plays, in seconds. */
  seconds: number;
  length: string;
  /** Its whole mix, played once through. */
  src: string;
  /** Brings it level with the others: they are all heard about as loud. */
  gain: number;
  /** What it does to the room: sinks it under water, turns it into a wet night in a film noir, or catches the end of the day. */
  light: 'water' | 'blinds' | 'sun';
  /** What the projector throws while it plays, cut to the song and as long as it. `tint` is the colour of its light. */
  film: { src: string; colour: boolean; tint: [number, number, number]; credit: string };
  /**
   * What happens to that light over the song, as [seconds, level] from one change to the next. For water, how near the
   * surface you are; for the night in the film noir, how much of the street is lit; for the sun, how far down it has gone.
   */
  story: [number, number][];
  /** Words the projector burns into the film, and when. */
  words?: { from: number; to: number; lines: string[] }[];
  desk?: DeskSpec;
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
    seconds: 189.13,
    length: '3:09',
    src: ocean,
    gain: 1.05,
    light: 'water',
    film: {
      src: oceanFilm,
      colour: false,
      tint: [1.06, 0.98, 0.86],
      credit: 'The film is cut from This Charming Couple (1950), Where the Mountains Meet the Sea (1959), Have I Told You Lately That I Love You? (1958) and Boats (1938), all in the public domain, from the Prelinger Archives.',
    },
    // Verse, lift, chorus; a night in the second verse; the bottom of the sea at 1:55; the last choruses; the tide going out.
    story: [[0, 0.45], [31, 0.5], [41.7, 0.9], [61, 1], [66, 0.4], [83, 0.4], [94, 0.95], [113, 1], [117.5, 0.04], [124, 0.1], [136, 0.45], [146.5, 1], [175, 1], [184, 0.3], [189, 0.1]],
    words: WORDS,
    desk: {
      level: 2.755,
      late: 805 / 44100,
      presence: OCEAN_PRESENCE,
      channels: [
        { id: 'piano', name: 'Piano', holds: 'candles', what: 'the candles', src: piano },
        { id: 'guitar', name: 'Guitar', holds: 'lamp', what: 'the film', src: guitar },
        { id: 'strings', name: 'Strings', holds: 'shine', what: 'the light', src: strings },
        { id: 'bass', name: 'Bass', holds: 'deep', what: 'the deep', src: bass },
        { id: 'percussion', name: 'Percussion', holds: 'tide', what: 'the current', src: percussion },
      ],
    },
    day: 0,
    label: [1, 1, 1],
    played: 'Upright piano, guitar, strings, slapped bass, percussion',
    room: 'A listening room at night, as if under the sea: everything blue and green, with rippling light moving slowly over the walls and the floor, and candles burning warm in the far corner. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman long ago, the sea at Santa Monica, and at the end a ship going away into fog.',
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
      colour: false,
      tint: [0.98, 1, 1.03],
      credit: 'The film is cut from The Big Combo (1955) and He Walked by Night (1948), both photographed by John Alton, both in the public domain.',
    },
    // The beat leaves at 1:22 and comes back at 1:28.
    story: [[0, 0.55], [9, 0.6], [12, 0.85], [33, 1], [81, 1], [83, 0.06], [87.3, 0.06], [88.6, 1], [152, 1], [163, 0.35]],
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
    film: {
      src: childsPlayFilm,
      colour: true,
      tint: [1, 0.97, 0.9],
      credit: 'The film is cut from A Visit to Santa (1963), a Penneys toy commercial, an amateur film of an amusement park, and Coney Island, U.S.A., all in the public domain, from the Prelinger Archives.',
    },
    // The sun goes down over the song. By the time the fairground lights come on, at 2:32, it is evening.
    story: [[0, 0], [68, 0.28], [107, 0.5], [130, 0.68], [153, 1]],
    day: 0.3,
    label: [1, 0.76, 0.2],
    played: 'Keys, pad, lead synth, two synth arps, bass, percussion',
    room: 'A listening room at the end of a sunny day: low golden light comes through a window behind you and lies across the oak slats, with the turning shadows of a hanging mobile in it, some of them red, yellow and blue. A projector throws a faded colour film onto the wall: toys, model trains, spinning teacups, a fairground. As the song goes on the sun goes down, the fairground lights come on, and it ends in fireworks. A record turns on the wall-mounted player.',
  },
];
