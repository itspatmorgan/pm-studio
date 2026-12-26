import type { Disc } from '../record';
import mix from './hosted-media/mix.m4a';
import film from './hosted-media/film.mp4';
import cover from './hosted-media/sleeve.jpg';
import horns from './hosted-media/parts/horns.aac';
import keys from './hosted-media/parts/keys.aac';
import bells from './hosted-media/parts/bells.aac';
import bass from './hosted-media/parts/bass.aac';
import drums from './hosted-media/parts/drums.aac';
import there from './place/there.webp';
import parts from './place/parts.png';
import measured from './measured.json';

export const noir: Disc = {
  id: 'noir',
  title: 'Noir',
  cover,
  seconds: 172,
  length: '2:52',
  src: mix,
  gain: 0.82,
  light: 'blinds',
  film: {
    src: film,
    colour: false,
    tint: [0.98, 1, 1.03],
    lettering: 'heavy',
    opens: 5.52,
    ends: 160.4,
    credits: 166.2,
    billing: [
      ['Music', 'Patrick Morgan'],
      ['Pictures from', 'The Big Combo, 1955', 'He Walked by Night, 1948'],
      ['Photographed by', 'John Alton'],
    ],
  },
  // The cars come with the horns. Whoever it is stands there once, when the drums and the bass have gone.
  place: { by: 'headlights', there, parts, cars: [32, 109], someone: 78 },
  desk: {
    level: measured.level,
    late: measured.late,
    channels: [
      { id: 'horns', name: 'Horns', holds: 'neon', what: 'the neon', src: horns, moves: measured.moves.horns },
      { id: 'keys', name: 'Keys', holds: 'candles', what: 'the candles', src: keys, moves: measured.moves.keys },
      { id: 'bells', name: 'Bells', holds: 'rain', what: 'the rain', src: bells, moves: measured.moves.bells },
      { id: 'bass', name: 'Bass', holds: 'lamp', what: 'the film', src: bass, moves: measured.moves.bass },
      { id: 'drums', name: 'Drums', holds: 'street', what: 'the street', src: drums, moves: measured.moves.drums },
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
    ['Room', 'Painted again by the same model, this time as the office of whoever has the case. The headlights, the blinds, the neon, the rain and whoever is at the window are drawn as it plays.'],
  ],
  room: 'A listening room late on a wet night. The lights go out, and there is only a corner of candles. A car passes in the street, and where its headlights sweep through the blinds the room is a detective’s office: dark panelling, tall wet windows, a box of case files, a cigarette still burning. Everything of yours stays where it was. After that it is nearly black. A streetlight cuts through the blinds onto the panels and the records, and a red neon sign outside burns along the wall and the floor, goes out, and comes back. A projector throws old film noir onto the wall through the smoke. Once, lights come on across the street, and the shadow of someone standing in them is on the wall. The lights and the neon go out together, and when the neon comes back there is nobody. At the end the neon dies, and another car takes the office away.',
};
