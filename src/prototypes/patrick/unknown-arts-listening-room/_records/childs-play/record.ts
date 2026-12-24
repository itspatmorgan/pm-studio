import type { Disc } from '../record';
import mix from './hosted-media/mix.m4a';
import film from './hosted-media/film.mp4';
import cover from './hosted-media/sleeve.jpg';
import keys from './hosted-media/parts/keys.aac';
import pad from './hosted-media/parts/pad.aac';
import synths from './hosted-media/parts/synths.aac';
import bass from './hosted-media/parts/bass.aac';
import percussion from './hosted-media/parts/percussion.aac';
import measured from './measured.json';

export const childsPlay: Disc = {
  id: 'childs-play',
  title: 'Child’s Play',
  cover,
  seconds: 219.4,
  length: '3:39',
  src: mix,
  gain: 1,
  light: 'sun',
  film: {
    src: film,
    colour: true,
    tint: [1, 0.97, 0.9],
    lettering: 'blocks',
    opens: 5.65,
    ends: 206.6,
    credits: 213,
    billing: [
      ['Music', 'Patrick Morgan'],
      ['Pictures from', 'A Visit to Santa, 1963', 'A Penneys toy commercial', 'Someone’s home movie of a fairground', 'Coney Island, U.S.A., 1952'],
    ],
  },
  desk: {
    level: measured.level,
    late: measured.late,
    channels: [
      { id: 'keys', name: 'Keys', holds: 'lamp', what: 'the film', src: keys, moves: measured.moves.keys },
      { id: 'pad', name: 'Pad', holds: 'sun', what: 'the sun', src: pad, moves: measured.moves.pad },
      { id: 'synths', name: 'Synths', holds: 'mobile', what: 'the mobile', src: synths, moves: measured.moves.synths },
      { id: 'bass', name: 'Bass', holds: 'candles', what: 'the candles', src: bass, moves: measured.moves.bass },
      { id: 'percussion', name: 'Percussion', holds: 'leaves', what: 'the leaves', src: percussion, moves: measured.moves.percussion },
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
};
