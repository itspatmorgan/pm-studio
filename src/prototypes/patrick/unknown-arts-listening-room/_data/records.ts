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
import horns from '../hosted-media/parts/noir/horns.aac';
import noirKeys from '../hosted-media/parts/noir/keys.aac';
import bells from '../hosted-media/parts/noir/bells.aac';
import noirBass from '../hosted-media/parts/noir/bass.aac';
import drums from '../hosted-media/parts/noir/drums.aac';
import keys from '../hosted-media/parts/childs-play/keys.aac';
import pad from '../hosted-media/parts/childs-play/pad.aac';
import synths from '../hosted-media/parts/childs-play/synths.aac';
import lowBass from '../hosted-media/parts/childs-play/bass.aac';
import taps from '../hosted-media/parts/childs-play/percussion.aac';
import { WORDS } from './words';

export type RecordId = 'ocean' | 'noir' | 'childs-play';
/** A part of the room that an instrument holds up: turn the instrument down and it goes too. */
export type Holds = 'candles' | 'lamp' | 'shine' | 'deep' | 'tide' | 'neon' | 'street' | 'rain' | 'sun' | 'mobile' | 'leaves';
/** A song's separate instruments, for its mixing desk. Each carries its own share of the reverb and the delay. */
export type DeskSpec = {
  /** What brings the instruments together up to the level of the finished mix, and how late their files run, in seconds. */
  level: number;
  late: number;
  /** Its faders. Each has its own moves through the song (_data/presence.ts), and the room follows the fader. */
  channels: { id: string; name: string; holds: Holds; what: string; src: string }[];
};
export type Disc = {
  id: RecordId;
  title: string;
  /** The front of its sleeve. */
  cover: string;
  /** How long it plays, in seconds, until the last of it has died away. */
  seconds: number;
  length: string;
  /** Its whole mix, played once through. */
  src: string;
  /** Brings it level with the others: they are all heard about as loud. */
  gain: number;
  /** What it does to the room: sinks it under water, turns it into a wet night in a film noir, or catches the end of the day. */
  light: 'water' | 'blinds' | 'sun';
  /**
   * What the projector throws while it plays, cut to the song. `tint` is the colour of its light. It has a title first,
   * and the picture `opens` on a bar line; The End comes up over the last shot at `ends`, and once the last note has
   * been played, at `credits`, there is the `billing`: what each was, and who or what it was.
   */
  film: { src: string; colour: boolean; tint: [number, number, number]; opens: number; ends: number; credits: number; billing: [string, ...string[]][] };
  /** Words the projector burns into the film, and when. */
  words?: { from: number; to: number; lines: string[] }[];
  desk: DeskSpec;
  /** How much of the daylight is left while it plays, 0 to 1. */
  day: number;
  /** The colour of the label in the middle of the record. */
  label: [number, number, number];
  /** The back of its sleeve, in the colours of its front: the card, what is printed on it, and an ink for each instrument. */
  back: { paper: string; ink: string; inks: string[] };
  /** How this record was made, and only this one. What every record shares is in the insert (_components/Insert.tsx). */
  notes: [string, string][];
  /** For someone who can't see the room. */
  room: string;
};

export const RECORDS: Disc[] = [
  {
    id: 'ocean',
    title: 'Ocean of Memories',
    cover: oceanCover,
    seconds: 195.5,
    length: '3:15',
    src: ocean,
    gain: 1.05,
    light: 'water',
    film: {
      src: oceanFilm,
      colour: false,
      tint: [1.06, 0.98, 0.86],
      opens: 5.22,
      ends: 183,
      credits: 189.6,
      billing: [
        ['Music and lyrics', 'Patrick Morgan'],
        ['Pictures from', 'This Charming Couple, 1950', 'Where the Mountains Meet the Sea, 1959', 'Have I Told You Lately That I Love You?, 1958', 'Boats, 1938'],
      ],
    },
    words: WORDS,
    desk: {
      level: 2.755,
      late: 805 / 44100,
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
    back: { paper: '#1d4249', ink: '#f0e6d4', inks: ['#e8a084', '#d9c3ad', '#8fc6c4', '#5f9fb0', '#c9d8c5'] },
    notes: [
      ['Music and lyrics', 'Patrick Morgan'],
      ['Stems', 'Nine. Upright piano, upright piano high, guitar, sampled guitar, Tron strings, slapped bass, percussion, and the returns from a convolution reverb and a delay.'],
      ['Film', 'Cut from This Charming Couple (1950), Where the Mountains Meet the Sea (1959), Have I Told You Lately That I Love You? (1958) and Boats (1938). Public domain, from the Prelinger Archives.'],
      ['Sleeve', 'Painted by a model, Nano Banana, asked for a folk and soul record from about 1973: an upright piano, half under a calm sea.'],
    ],
    room: 'A listening room at night, as if under the sea: everything blue and green, with rippling light moving slowly over the walls and the floor, and candles burning warm in the far corner. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman long ago, the sea at Santa Monica, and at the end a ship going away into fog.',
  },
  {
    id: 'noir',
    title: 'Noir',
    cover: noirCover,
    seconds: 172,
    length: '2:52',
    src: noir,
    gain: 0.82,
    light: 'blinds',
    film: {
      src: noirFilm,
      colour: false,
      tint: [0.98, 1, 1.03],
      opens: 5.52,
      ends: 160.4,
      credits: 166.2,
      billing: [
        ['Music', 'Patrick Morgan'],
        ['Pictures from', 'The Big Combo, 1955', 'He Walked by Night, 1948'],
        ['Photographed by', 'John Alton'],
      ],
    },
    desk: {
      level: 0.989,
      late: 1024 / 44100,
      channels: [
        { id: 'horns', name: 'Horns', holds: 'neon', what: 'the neon', src: horns },
        { id: 'keys', name: 'Keys', holds: 'candles', what: 'the candles', src: noirKeys },
        { id: 'bells', name: 'Bells', holds: 'rain', what: 'the rain', src: bells },
        { id: 'bass', name: 'Bass', holds: 'lamp', what: 'the film', src: noirBass },
        { id: 'drums', name: 'Drums', holds: 'street', what: 'the street', src: drums },
      ],
    },
    day: 0,
    label: [0.78, 0.2, 0.14],
    back: { paper: '#a92f1c', ink: '#fbf1e2', inks: ['#fbf1e2', '#1a0f0c'] },
    notes: [
      ['Music', 'Patrick Morgan'],
      ['Stems', 'Ten. Trumpet, clarinet, bells, two keys, bass, 808, drums, and the returns from a long bright reverb and a delay.'],
      ['Film', 'Cut from The Big Combo (1955) and He Walked by Night (1948), both photographed by John Alton. Public domain.'],
      ['Sleeve', 'Painted by a model, Nano Banana, asked for a jazz record from about 1959: a trumpet on a wet street, cut across by one red shape.'],
      ['Room', 'Painted again by the same model, as a night in a film noir.'],
    ],
    room: 'A listening room very late on a wet night, nearly black. A streetlight behind you lays the stripes of a venetian blind across the olive tree and the records. A projector throws old film noir onto the wall through drifting smoke: a city at night, a man in a hat, a woman stepping out of the fog. Rain runs down the tall window, and a red neon sign outside glows through it onto the curtain and the floor. Candles burn low in the corner, and a record turns on the wall-mounted player.',
  },
  {
    id: 'childs-play',
    title: 'Child’s Play',
    cover: childsPlayCover,
    seconds: 219.4,
    length: '3:39',
    src: childsPlay,
    gain: 1,
    light: 'sun',
    film: {
      src: childsPlayFilm,
      colour: true,
      tint: [1, 0.97, 0.9],
      opens: 5.65,
      ends: 206.6,
      credits: 213,
      billing: [
        ['Music', 'Patrick Morgan'],
        ['Pictures from', 'A Visit to Santa, 1963', 'A Penneys toy commercial', 'Someone’s home movie of a fairground', 'Coney Island, U.S.A., 1952'],
      ],
    },
    desk: {
      level: 0.989,
      late: 1024 / 44100,
      channels: [
        { id: 'keys', name: 'Keys', holds: 'lamp', what: 'the film', src: keys },
        { id: 'pad', name: 'Pad', holds: 'sun', what: 'the sun', src: pad },
        { id: 'synths', name: 'Synths', holds: 'mobile', what: 'the mobile', src: synths },
        { id: 'bass', name: 'Bass', holds: 'candles', what: 'the candles', src: lowBass },
        { id: 'percussion', name: 'Percussion', holds: 'leaves', what: 'the leaves', src: taps },
      ],
    },
    day: 0.3,
    label: [1, 0.76, 0.2],
    back: { paper: '#ecdfc8', ink: '#2a211a', inks: ['#c9412f', '#dd9f1f', '#2c5aa8', '#3f8a4c', '#2a211a'] },
    notes: [
      ['Music', 'Patrick Morgan'],
      ['Stems', 'Nine. Keys, pad, lead synth, two synth arps, bass, percussion, and the returns from a convolution reverb and a delay.'],
      ['Film', 'Cut from A Visit to Santa (1963), a Penneys toy commercial, an amateur film of an amusement park, and Coney Island, U.S.A. (1952). Public domain, from the Prelinger Archives.'],
      ['Sleeve', 'Painted by a model, Nano Banana, asked for an electronic record from about 1977, by an illustrator remembering being six.'],
    ],
    room: 'A listening room at the end of a sunny day: low golden light comes through a window behind you and lies across the oak slats, with the turning shadows of a hanging mobile in it, some of them red, yellow and blue. A projector throws a faded colour film onto the wall: toys, model trains, spinning teacups, a fairground. The fairground lights come on toward the end, and it finishes in fireworks. Candles burn in the corner. A record turns on the wall-mounted player.',
  },
];
