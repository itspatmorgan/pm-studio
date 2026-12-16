import corkOak from '../hosted-media/pictures/motifs/cork-oak.jpg';
import grapes from '../hosted-media/pictures/motifs/grapes.jpg';
import lemons from '../hosted-media/pictures/motifs/lemons.jpg';
import olives from '../hosted-media/pictures/motifs/olives.jpg';
import sardines from '../hosted-media/pictures/motifs/sardines.jpg';
import stork from '../hosted-media/pictures/motifs/stork.jpg';
import swallow from '../hosted-media/pictures/motifs/swallow.jpg';

/** Something from Portugal to paint on a tile, and what the model is asked to paint. */
export type Picture = { id: string; name: string; image: string; prompt: string };

export const PICTURES: Picture[] = [
  {
    id: 'swallow',
    name: 'Swallow',
    image: swallow,
    prompt: 'A swallow in flight with a long forked tail',
  },
  {
    id: 'stork',
    name: 'Stork',
    image: stork,
    prompt: 'A white stork standing on its big stick nest',
  },
  {
    id: 'olives',
    name: 'Olives',
    image: olives,
    prompt: 'Olive branches with slender leaves and plump olives',
  },
  {
    id: 'grapes',
    name: 'Grapes',
    image: grapes,
    prompt: 'Hanging bunches of wine grapes with vine leaves and curling tendrils',
  },
  {
    id: 'lemons',
    name: 'Lemons',
    image: lemons,
    prompt: 'A lemon branch with ripe lemons and leaves',
  },
  {
    id: 'cork-oak',
    name: 'Cork oak',
    image: corkOak,
    prompt: 'A spreading cork oak tree with a thick trunk',
  },
  {
    id: 'sardines',
    name: 'Sardines',
    image: sardines,
    prompt: 'Silver sardines swimming side by side',
  },
];
