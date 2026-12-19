import type { ReactNode } from 'react';
import { start, type Reading } from '../living/words';
import type { Pose } from './computer';

/** Everything a film can set by itself, and the visitor can take hold of. */
export type Knobs = Pick<Reading, 'qr' | 'payroll' | 'days' | 'bar' | 'ruled' | 'production' | 'reach' | 'limit' | 'block' | 'make' | 'corner'> & {
  /** How far a race to scale has run. */
  race: number;
  hour: number;
  /** How far along the street, 0 to 1. */
  walk: number;
  pattern: string;
  seed: number;
  scale: number;
  weight: number;
  letters: boolean;
  essay: number;
  /** How many photos have turned from line into photo. */
  seen: number;
  dots: string;
};
export const rest: Knobs = { ...start, bar: 99, limit: 60, hour: 6, walk: 0, race: 0, pattern: 'ridgelines', seed: 801, scale: 1, weight: 1, letters: false, essay: 0, seen: 0, dots: '1234' };

/** What a chapter is given to draw itself with. `set` is the visitor's hand: it stops the film and keeps what they chose. */
export type Ctl = {
  cam?: Cam;
  /** Where the computer it's on is seen from. */
  pose: Pose;
  /** Goes through to another film, at one of its chapters, with the stage set as given. */
  visit: (film: string, chapter?: number, to?: Partial<Knobs>) => void; now: Knobs; set: (next: Partial<Knobs>) => void; hold: () => void; playing: boolean; still: boolean; phone: boolean };

/** Where the camera is on a demo: the middle of what it sees, and how much of the width, all as parts of the whole. A phone
 * sees a narrower part of it, so it says where the middle of that is. */
export type Cam = [x: number, y: number, w: number, phone: number];
/** `desk` sees the work on the computer it was made for, before going in to it. */
export type Beat = { at: number; say?: ReactNode; cam?: Cam; desk?: boolean };

export type Chapter = {
  /** Chapters with the same scene keep it on stage, so a film carries on from one into the next. */
  scene?: string;
  name: string;
  ms: number;
  say: (c: Ctl) => ReactNode;
  /** A chapter with more than one thing to see says each as it comes. The first is what `say` says. */
  beats?: Beat[];
  show: (c: Ctl) => ReactNode;
  /** What the film does with its own knobs, from 0 to 1 through the chapter. */
  auto?: (t: number) => Partial<Knobs>;
  /** Something to handle, so pressing it isn't a press on the film. */
  live?: boolean;
};
export type Film = {
  id: string;
  name: string;
  /** Said of it on the table. */
  says: string;
  /** The facts beside its name once it's open. */
  facts?: string;
  link?: { label: string; href: string; out?: boolean };
  /** What it asks, to bring someone in from the page before. */
  ask: string;
  /** What it plays, a step at a time. */
  chapters?: Chapter[];
  /** A page to go through at your own pace, in place of steps, and how its figures are set to begin with. */
  page?: (c: Ctl) => ReactNode;
  begin?: Partial<Knobs>;
};

export const ramp = (t: number, a: number, b: number, from: number, to: number) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return from + (to - from) * (k * k * (3 - 2 * k));
};
