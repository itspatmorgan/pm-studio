import type { Disc } from '../record';
import mix from './hosted-media/mix.m4a';
import film from './hosted-media/film.mp4';
import cover from './hosted-media/sleeve.jpg';
import piano from './hosted-media/parts/piano.aac';
import guitar from './hosted-media/parts/guitar.aac';
import strings from './hosted-media/parts/strings.aac';
import bass from './hosted-media/parts/bass.aac';
import percussion from './hosted-media/parts/percussion.aac';
import there from './place/there.webp';
import flooded from './place/flooded.webp';
import bare from './place/bare.webp';
import parts from './place/parts.png';
import { WORDS } from './words';
import measured from './measured.json';

export const ocean: Disc = {
  id: 'ocean',
  title: 'Ocean of Memories',
  cover,
  seconds: 195.5,
  length: '3:15',
  src: mix,
  lingers: 185,
  gain: 1.05,
  light: 'water',
  film: {
    src: film,
    colour: false,
    tint: [1.06, 0.98, 0.86],
    lettering: 'serif',
    opens: 5.22,
    ends: 183,
    credits: 189.6,
    billing: [
      ['Music and lyrics', 'Patrick Morgan'],
      ['Pictures from', 'This Charming Couple, 1950', 'Where the Mountains Meet the Sea, 1959', 'Have I Told You Lately That I Love You?, 1958', 'Boats, 1938'],
    ],
  },
  words: WORDS,
  place: { by: 'tide', there, flooded, bare, parts },
  desk: {
    level: measured.level,
    late: measured.late,
    channels: [
      { id: 'piano', name: 'Piano', holds: 'candles', what: 'the candles', src: piano, moves: measured.moves.piano },
      { id: 'guitar', name: 'Guitar', holds: 'lamp', what: 'the film', src: guitar, moves: measured.moves.guitar },
      { id: 'strings', name: 'Strings', holds: 'shine', what: 'the light', src: strings, moves: measured.moves.strings },
      { id: 'bass', name: 'Bass', holds: 'deep', what: 'the deep', src: bass, moves: measured.moves.bass },
      { id: 'percussion', name: 'Percussion', holds: 'tide', what: 'the current', src: percussion, moves: measured.moves.percussion },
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
  room: 'A listening room at night, as if under the sea: everything blue and green, with rippling light moving slowly over the walls and the floor, and candles burning warm in the far corner. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman long ago, the sea at Santa Monica, and at the end a ship going away into fog. As the song begins the sea comes in over the floor and the walls turn to stone, with arches open to the water, while everything in the room stays where it was. At the end they turn back.',
};
