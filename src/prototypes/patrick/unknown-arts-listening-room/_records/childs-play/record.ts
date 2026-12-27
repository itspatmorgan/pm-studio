import type { Disc } from '../record';
import mix from './hosted-media/mix.m4a';
import film from './hosted-media/film.mp4';
import cover from './sleeve.jpg';
import painted from './back.webp';
import title from './title.webp';
import keys from './hosted-media/parts/keys.aac';
import pad from './hosted-media/parts/pad.aac';
import synths from './hosted-media/parts/synths.aac';
import bass from './hosted-media/parts/bass.aac';
import percussion from './hosted-media/parts/percussion.aac';
import there from './place/there.webp';
import later from './place/later.webp';
import parts from './place/parts.png';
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
  // The rides light up as the film gets to its own, and the fireworks go up with the film's.
  place: { by: 'flare', there, later, parts, dusk: [70, 156], rides: [149, 166], fireworks: 201 },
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
  back: { paper: '#141d2c', ink: '#f3e9d8', sky: '#3a2e26', inks: ['#a3321f', '#7d4e0c', '#2a5590', '#2b5f3d', '#4a4039'], painted, title, dips: 0.2, open: 'above', across: 0.675 },
  notes: [
    ['Music', 'Composed by Patrick Morgan in Ableton Live.'],
    ['Film', 'Cut from A Visit to Santa (1963), Coney Island, U.S.A. (1952), a Penneys toy commercial and an amateur film of an amusement park. Public domain.'],
    ['Art', 'Sleeve and room painted by Nano Banana 3. Sun flare, ride lights and fireworks drawn in code.'],
  ],
  room: 'A listening room at the end of a sunny day: low golden light comes through a window behind you and lies across the oak slats, with the turning shadows of a hanging mobile in it, some of them red, yellow and blue. A projector throws a faded colour film onto the wall: toys, model trains, spinning teacups, a fairground. The fairground lights come on toward the end, and it finishes in fireworks. Candles burn in the corner. A record turns on the wall-mounted player. As the song begins the sun flares like the start of a home movie, and burns the walls away: the room is out on a wooden pier, with the sea behind it and a Ferris wheel far off along the beach. The day goes down slowly as it plays. The lights come on over the water, there are small silent fireworks a long way off, and then the flare brings the room back.',
};
