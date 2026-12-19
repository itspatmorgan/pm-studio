import home from '../hosted-media/in-home.mp4';
import homeStill from '../hosted-media/in-home.jpg';
import homeDark from '../hosted-media/in-home-dark.mp4';
import homeStillDark from '../hosted-media/in-home-dark.jpg';
import tide from '../hosted-media/tide.mp4';
import tideStill from '../hosted-media/tide.jpg';
import tideDark from '../hosted-media/tide-dark.mp4';
import tideStillDark from '../hosted-media/tide-dark.jpg';
import systems from '../hosted-media/in-systems.mp4';
import systemsStill from '../hosted-media/in-systems.jpg';
import systemsDark from '../hosted-media/in-systems-dark.mp4';
import systemsStillDark from '../hosted-media/in-systems-dark.jpg';
import visuals from '../hosted-media/in-visuals.mp4';
import visualsStill from '../hosted-media/in-visuals.jpg';
import visualsDark from '../hosted-media/in-visuals-dark.mp4';
import visualsStillDark from '../hosted-media/in-visuals-dark.jpg';
import type { Place } from '@/systems/paper/components/film';

// Design Studio in use: a film for each of its four places, all on real work. Home ends by opening Tide, a small clock made in it for
// this, and that's the one Prototypes goes on to design.

export const places: Place[] = [
  {
    name: 'Home',
    says: 'Design Studio’s front page: featured work opening up close, then a search that opens a prototype',
    light: [home, homeStill],
    dark: [homeDark, homeStillDark],
    beats: [
      { at: 0, says: 'The best work, up front' },
      { at: 11.27, says: 'Everything else, a few keys away' },
    ],
  },
  {
    name: 'Prototypes',
    says: 'A clock being designed in Design Studio: its brief, the working clock, its dials, and nine versions of it on a canvas',
    light: [tide, tideStill],
    dark: [tideDark, tideStillDark],
    beats: [
      { at: 0, says: 'Write it down' },
      { at: 6.2, says: 'Make it real' },
      { at: 12.9, says: 'Tune it by feel' },
      { at: 23.95, says: 'Compare every version' },
    ],
  },
  {
    name: 'Systems',
    says: 'A design system in Design Studio: its colors and type, its live components, and then a second system',
    light: [systems, systemsStill],
    dark: [systemsDark, systemsStillDark],
    beats: [
      { at: 0, says: 'The colors and type' },
      { at: 9.28, says: 'The components, live' },
      { at: 21.66, says: 'Another system, right beside it' },
    ],
  },
  {
    name: 'Visuals',
    says: 'Pictures for a case study in Design Studio: all of them together, seven versions of one, and one piece of art at two sizes',
    light: [visuals, visualsStill],
    dark: [visualsDark, visualsStillDark],
    beats: [
      { at: 0, says: 'Every picture for a case study' },
      { at: 7.4, says: 'Every version, and the one picked' },
      { at: 16.38, says: 'One piece of art at each size' },
    ],
  },
];
