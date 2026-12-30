// @module/film: what a view imports to show a video, or its storyboard, from the prototype's hosted-media/ folder (README.md).
export { Video, type Size } from './Video';
export { Storyboard } from './Storyboard';
// What a take in a prototype's _film/ folder is written with. Types only: pnpm film runs it.
export type { Frame, Page } from 'playwright';
export type { Kit, Take } from './take';
