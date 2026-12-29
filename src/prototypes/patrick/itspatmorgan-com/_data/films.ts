import home from '../hosted-media/ds-home.mp4';
import homeStill from '../hosted-media/ds-home.jpg';
import homeDark from '../hosted-media/ds-home-dark.mp4';
import homeStillDark from '../hosted-media/ds-home-dark.jpg';
import prototypes from '../hosted-media/ds-prototypes.mp4';
import prototypesStill from '../hosted-media/ds-prototypes.jpg';
import systems from '../hosted-media/ds-systems.mp4';
import systemsStill from '../hosted-media/ds-systems.jpg';
import visuals from '../hosted-media/ds-visuals.mp4';
import visualsStill from '../hosted-media/ds-visuals.jpg';
import type { Place } from '@/systems/uads/components/film';

// Design Studio in use: a film for each of its four places, all on one prototype, Rua dos Azulejos. They're visuals in the
// Design Studio prototype's films/, made from the takes and edits in films/_film/ there. Home has a dark cut; the other three show the same film in both modes,
// and Systems ends at night in the system's own dark colors.

export const places: Place[] = [
  {
    name: 'Home',
    says: 'Design Studio’s Home opens the last prototype, Rua dos Azulejos, then its design system and its share card in Visuals, and comes back to Home',
    light: [home, homeStill],
    dark: [homeDark, homeStillDark],
    beats: [
      { at: 0, says: 'Pick up the last prototype' },
      { at: 7.1, says: 'Its design system, a click away' },
      { at: 14, says: 'Its visuals, one more' },
      { at: 15.8, says: 'Right where you left them' },
    ],
  },
  {
    name: 'Prototypes',
    says: 'A view of Rua dos Azulejos gets Lisbon’s skyline, then its branch layer moves in front of the wall on the prototype’s canvas',
    light: [prototypes, prototypesStill],
    dark: [prototypes, prototypesStill],
    beats: [
      { at: 0, says: 'Point at what to change' },
      { at: 4.6, says: 'Every layer of the view on its canvas' },
      { at: 11.9, says: 'Back on the finished view' },
    ],
  },
  {
    name: 'Systems',
    says: 'A purple button on Rua dos Azulejos turns blue once the primary color changes in its design system, with every component and then the prototype',
    light: [systems, systemsStill],
    dark: [systems, systemsStill],
    beats: [
      { at: 0, says: 'Say what’s wrong' },
      { at: 4.5, says: 'Change it once, in the design system' },
      { at: 9.3, says: 'Every component follows' },
      { at: 14.6, says: 'And so does the prototype' },
      { at: 19.3, says: 'Light and dark, from one system' },
    ],
  },
  {
    name: 'Visuals',
    says: 'A shared link to Rua dos Azulejos shows a screenshot, until its share card goes through three versions in Visuals and one is picked',
    light: [visuals, visualsStill],
    dark: [visuals, visualsStill],
    beats: [
      { at: 0, says: 'A share card that looks like a screenshot' },
      { at: 1.8, says: 'Give each version a direction' },
      { at: 12.4, says: 'Keep every version, pick one' },
      { at: 16.7, says: 'The one you picked goes out' },
    ],
  },
];
