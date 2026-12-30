// @module/film: what a view imports to show a film, or its storyboard, from the prototype's hosted-media/ folder (README.md).
export { Film, type Size } from './Film';
export { Storyboard } from './Storyboard';
// The thread a set of films is for, to edit and watch as it will be read.
export { Thread } from './thread/Thread';
export { Posts } from './thread/posts';
export { filmsIn, type FilmVersion } from './versions';
// What a take in a prototype's _film/ folder is written with. Types only: pnpm film runs it.
export type { Frame, Page } from 'playwright';
export type { Kit, Take } from './take';
