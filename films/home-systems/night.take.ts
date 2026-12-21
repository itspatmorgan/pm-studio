import { defineTake } from '../../src/modules/film/film.ts';
import day from './day.take.ts';

// The same house after dark. Its controls go dark with it, from the system's own dark colors.
export default defineTake(import.meta, { ...day, at: '2026-12-10T22:10:00Z' });
