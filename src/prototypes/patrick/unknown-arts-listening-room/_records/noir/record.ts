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
  place: { by: 'headlights', there, parts },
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
    ['Room', 'Painted again by the same model, as a night in a film noir, and then as the office of whoever has the case. The headlights, the blinds and the rain are drawn as it plays.'],
  ],
  room: 'A listening room very late on a wet night, nearly black. A streetlight behind you lays the stripes of a venetian blind across the olive tree and the records. A projector throws old film noir onto the wall through drifting smoke: a city at night, a man in a hat, a woman stepping out of the fog. Rain runs down the tall window, and a red neon sign outside glows through it onto the curtain and the floor. Candles burn low in the corner, and a record turns on the wall-mounted player. As the song begins the lights go out, a car passes in the street, and where its headlights sweep through the blinds the room is a detective’s office: dark panelling, tall wet windows, a box of case files and a cigarette still burning. Everything of yours stays where it was. At the end the neon dies, and another car takes the office away.',
};
