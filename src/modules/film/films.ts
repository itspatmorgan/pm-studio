// What a prototype's Films page is given (server.ts), and how it's asked for.
export type By = { name: string; handle?: string; picture?: string };

export type FilmStage = 'Script' | 'Storyboard' | 'Rough cut' | 'Final cut';

export type FilmInWork = {
  /** What it's made as: `wide`, or in a set `03-wall`. */
  name: string;
  label: string;
  /** What it shows, in a sentence, from its edit. */
  about: string;
  /** In seconds, as its edit is laid out now. */
  length: number;
  /** How far it has got: the newest thing made of it. */
  stage: FilmStage;
  /** When that was made, as a time in milliseconds. */
  made?: number;
  video?: string;
  /** What it shows before it plays: the moment that stands for it, or a storyboard's first shot. */
  picture?: string;
  sound: boolean;
  /** Its post, for a film of a set. */
  words: string;
};

/** A folder in a `_film/`: one film, or a set of them that go out together. */
export type FilmFolder = {
  /** Its path in the prototype, such as `making-of/_film/thread`. */
  place: string;
  label: string;
  isSet: boolean;
  by: By;
  films: FilmInWork[];
};

export type PrototypeRef = { contributor: string; prototype: string };
export type WordsChange = PrototypeRef & { place: string; name: string; words: string; was: string };
/** What the file holds now. When it wasn't saved, someone else, such as an agent, had changed it since it was read. */
export type WordsAnswer = { saved: boolean; words: string };

/** What Film adds to the manifest: the prototypes that have films, by permanent ID. */
export type FilmsContribution = { prototypes: string[] };

/** Sent to open pages when a film's script or a post's words change on disk. */
export const FILMS_CHANGED = 'film:changed';
/** Where the dev server gives a page the films, from the cutting room. */
export const FILMS_ROUTE = '__film';
/** The page's place in a prototype's address: /prototypes/<id>/films. */
export const FILMS_PAGE = 'films';
