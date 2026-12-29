import type { Locator, Page } from 'playwright';

export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Box = Point & Size;
/** Something on the page to point at: an element, or a place in CSS pixels. */
export type Target = Locator | Point;

/** What a take's script is handed. Every call films as it goes: nothing on the page moves unless a frame is taken of it. */
export type Kit = {
  page: Page;
  /** Names the moment, for the step sheet and for an edit to cut to. */
  mark(label: string): void;
  /** Films for this long while nothing is pressed. */
  hold(ms: number): Promise<void>;
  move(to: Target, ms?: number): Promise<void>;
  click(on: Target, ms?: number): Promise<void>;
  type(into: Locator, text: string): Promise<void>;
  scroll(by: number | { dx?: number; dy?: number }, ms?: number): Promise<void>;
  drag(from: Target, to: Target, ms?: number): Promise<void>;
  /** Pinches at the pointer: positive to zoom in. One unit is about what a wheel's click is. */
  pinch(by: number, ms?: number): Promise<void>;
  /** Shows or hides the pointer in the cuts. */
  pointer(shown: boolean): void;
  /** Films until it shows, so a load is as long as it needs to be. */
  until(shows: Locator): Promise<void>;
  /** Lets the page run without filming it: a cut. */
  skip(ms: number): Promise<void>;
  /** Sends the camera there. A take that says where to look is never framed automatically. */
  look(at: Target, zoom?: number): Promise<void>;
  /** Pulls the camera back to the whole page. */
  wide(): void;
};

export type Take = {
  /** The page, as an address in the studio, such as /prototypes/<id>/artifacts/<id>. */
  address: string;
  /** Films the view by itself, without the studio around it. */
  alone?: boolean;
  theme?: 'light' | 'dark';
  /** Records what the page plays (Web Audio), in step with its frames, as footage/<name>/sound.wav. A context can last 120 seconds, off
   *  camera included, unless `seconds` says. With `only`, nothing is drawn: a take to lay under others. */
  sound?: boolean | { seconds?: number; only?: boolean };
  /** What's different when it's filmed in dark (`pnpm film --dark`), besides the theme. See it early, with --board --dark or --rough --dark. Such as an evening `at` for work that follows the clock. */
  dark?: Pick<Take, 'at'>;
  /** The page's own date and time when filming starts, for work that follows the clock. */
  at?: string;
  /** Runs before the page opens, to answer what it asks for differently: such as the studio's manifest as it was a version ago. */
  before?(page: Page): Promise<void>;
  /** How long the page runs before filming starts, in ms. 3000 unless set; 0 films it opening. */
  preroll?: number;
  /** In CSS pixels. 1920 × 1080 unless set. */
  viewport?: Size;
  /** Pixels filmed for each CSS pixel. Unless set, just enough to fill the cut with a still camera; set more for one that goes in close. */
  density?: number;
  /** Draws a fingertip where the page is pressed, in place of a pointer. */
  touch?: boolean;
  /** `still` unless set: it never moves, or goes only where `look` sends it. `auto` frames what's clicked and typed in. */
  camera?: 'auto' | 'still';
  play(kit: Kit): Promise<void>;
};

/** Something the script did. `t` and `end` are ms from the first frame. */
export type Step = {
  kind: 'click' | 'type' | 'scroll' | 'pinch' | 'drag' | 'look' | 'wide' | 'cut';
  t: number;
  end: number;
  label: string;
  mark?: string;
  box?: Box;
  zoom?: number;
};

/** What was filmed, beside clean.mp4: enough to cut it again, or for an editor to follow the pointer. */
export type Track = {
  version: 1;
  fps: number;
  /** The fingerprint of the script it was filmed from, so it's filmed again only when that changes. */
  script?: string;
  /** Whether what the page played was recorded. */
  sound?: boolean;
  /** The shapes it was filmed densely enough for. */
  shapes?: string[];
  /** Filmed at half its size, for a rough cut. */
  half: boolean;
  viewport: Size;
  camera: 'auto' | 'still';
  touch: boolean;
  /** Where the pointer is in each frame, and whether it's up, down or hidden (-1). */
  pointer: [x: number, y: number, state: 0 | 1 | -1][];
  steps: Step[];
  marks: { t: number; label: string }[];
  problems: string[];
};
