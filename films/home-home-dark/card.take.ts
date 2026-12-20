import { defineTake } from '../../src/modules/film/film.ts';
import light from '../home-home/card.take.ts';

export default defineTake(import.meta, { ...light, theme: 'dark' });
