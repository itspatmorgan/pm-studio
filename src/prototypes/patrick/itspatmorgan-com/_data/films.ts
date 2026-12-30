import home from '../hosted-media/ds-home.mp4';
import homeStill from '../hosted-media/ds-home.jpg';
import homeDark from '../hosted-media/ds-home-dark.mp4';
import homeStillDark from '../hosted-media/ds-home-dark.jpg';
import prototypes from '../hosted-media/ds-prototypes.mp4';
import prototypesStill from '../hosted-media/ds-prototypes.jpg';
import prototypesDark from '../hosted-media/ds-prototypes-dark.mp4';
import prototypesStillDark from '../hosted-media/ds-prototypes-dark.jpg';
import systems from '../hosted-media/ds-systems.mp4';
import systemsStill from '../hosted-media/ds-systems.jpg';
import systemsDark from '../hosted-media/ds-systems-dark.mp4';
import systemsStillDark from '../hosted-media/ds-systems-dark.jpg';
import visuals from '../hosted-media/ds-visuals.mp4';
import visualsStill from '../hosted-media/ds-visuals.jpg';
import visualsDark from '../hosted-media/ds-visuals-dark.mp4';
import visualsStillDark from '../hosted-media/ds-visuals-dark.jpg';
import type { Place } from '@/systems/uads/components/film';

// Design Studio in use: a video for each of its four places, all on one prototype, Rua dos Azulejos. They're the exports of the
// videos in the Design Studio prototype (videos/, saved in its hosted-media/exports/), copied here under the names the site uses. A
// caption's time is its shot's start in the video's edit, and light and dark share them.

export const places: Place[] = [
  {
    name: 'Home',
    says: 'Design Studio’s Home opens the last prototype, Rua dos Azulejos, then its share card and its design system, and comes back to Home',
    light: [home, homeStill],
    dark: [homeDark, homeStillDark],
    beats: [
      { at: 0, says: 'Pick up the last prototype' },
      { at: 11.3, says: 'Its share card, a click away' },
      { at: 15.3, says: 'Its design system, one more' },
      { at: 18.7, says: 'And back to Home' },
    ],
  },
  {
    name: 'Prototypes',
    says: 'A bare street scene in Rua dos Azulejos is built out in layers on the prototype’s canvas. A branch moves in front of the wall, and the finished scene has Lisbon behind it',
    light: [prototypes, prototypesStill],
    dark: [prototypesDark, prototypesStillDark],
    beats: [
      { at: 0, says: 'Say what to build' },
      { at: 4.6, says: 'Work on the scene in layers' },
      { at: 9.1, says: 'Put them in the order you want' },
      { at: 14.1, says: 'See it in the prototype' },
    ],
  },
  {
    name: 'Systems',
    says: 'A purple button on Rua dos Azulejos turns blue once the primary color changes in its design system, with every component and then the prototype',
    light: [systems, systemsStill],
    dark: [systemsDark, systemsStillDark],
    beats: [
      { at: 0, says: 'Say what’s wrong' },
      { at: 4.5, says: 'Change it once, in the design system' },
      { at: 9.3, says: 'Every component follows' },
      { at: 14.6, says: 'And so does the prototype' },
      { at: 19.1, says: 'Day or night, from one system' },
    ],
  },
  {
    name: 'Visuals',
    says: 'A shared link to Rua dos Azulejos shows a screenshot, until its share card goes through three versions and one is picked',
    light: [visuals, visualsStill],
    dark: [visualsDark, visualsStillDark],
    beats: [
      { at: 0, says: 'A share card that looks like a screenshot' },
      { at: 1.8, says: 'Give each version a direction' },
      { at: 12.4, says: 'Keep every version, pick one' },
      { at: 16.7, says: 'The one you picked goes out' },
    ],
  },
];
