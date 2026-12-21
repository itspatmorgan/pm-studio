import { defineTake } from '../../src/modules/film/film.ts';
import opening from './opening.take.ts';

// The same opening without the studio around it.
export default defineTake(import.meta, { ...opening, alone: true });
