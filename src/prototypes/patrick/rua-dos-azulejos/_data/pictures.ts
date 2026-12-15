import corkOak from '../assets/pictures/cork-oak.jpg';
import grapes from '../assets/pictures/grapes.jpg';
import lemons from '../assets/pictures/lemons.jpg';
import olives from '../assets/pictures/olives.jpg';
import sardines from '../assets/pictures/sardines.jpg';
import stork from '../assets/pictures/stork.jpg';
import swallow from '../assets/pictures/swallow.jpg';

/** Something from Portugal to paint on a tile: why it belongs there, and what the model is asked to paint. */
export type Picture = { id: string; name: string; image: string; about: string; prompt: string };

export const PICTURES: Picture[] = [
  {
    id: 'swallow',
    name: 'Swallow',
    image: swallow,
    about: 'They come back to the same eaves every spring. Ceramic swallows hang on houses all over Portugal.',
    prompt: 'A swallow in flight with a long forked tail',
  },
  {
    id: 'stork',
    name: 'Stork',
    image: stork,
    about: 'White storks nest on rooftops, chimneys and poles across the Alentejo.',
    prompt: 'A white stork standing on its big stick nest',
  },
  {
    id: 'olives',
    name: 'Olives',
    image: olives,
    about: 'The Alentejo’s hills are lined with olive trees.',
    prompt: 'Olive branches with slender leaves and plump olives',
  },
  {
    id: 'grapes',
    name: 'Grapes',
    image: grapes,
    about: 'For the vineyards, from the Douro’s terraces to the Alentejo’s plains.',
    prompt: 'Hanging bunches of wine grapes with vine leaves and curling tendrils',
  },
  {
    id: 'lemons',
    name: 'Lemons',
    image: lemons,
    about: 'A lemon tree grows in many a Portuguese courtyard.',
    prompt: 'A lemon branch with ripe lemons and leaves',
  },
  {
    id: 'cork-oak',
    name: 'Cork oak',
    image: corkOak,
    about: 'Portugal’s national tree. Its bark is cut by hand every nine years.',
    prompt: 'A spreading cork oak tree with a thick trunk',
  },
  {
    id: 'sardines',
    name: 'Sardines',
    image: sardines,
    about: 'Lisbon grills them in the street every June.',
    prompt: 'Silver sardines swimming side by side',
  },
];
