// What a record is, to the room. The room knows nothing else about any record, and a record nothing about the room but the
// names here: the light it brings, what its instruments hold up, and the hand its film is lettered in.

/** Seconds between an instrument's `moves`. */
export const EVERY = 2;

/** A part of the room that an instrument holds up: turn the instrument down and it goes too. */
export type Holds = 'candles' | 'lamp' | 'shine' | 'deep' | 'tide' | 'neon' | 'street' | 'rain' | 'sun' | 'mobile' | 'leaves';
/** A song's separate instruments, for its mixing desk. Each carries its own share of the reverb and the delay. */
export type DeskSpec = {
  /** What brings the instruments together up to the level of the finished mix, and how late their files run, in seconds. */
  level: number;
  late: number;
  /** Its faders. Each has its own moves through the song, and the room follows the fader. */
  channels: {
    id: string;
    name: string;
    holds: Holds;
    what: string;
    src: string;
    /** How much of it there is at each moment, 0 to 1: a number every two seconds (EVERY), averaged over about four, so the room moves with the arrangement and never with the beat. */
    moves: number[];
  }[];
};
/**
 * Another place, painted over the photograph of the room so that everything in it stands exactly where it stood. `there` is
 * the place, and `parts` says what is what in it: red for the things that stay and green for what is seen through its
 * openings. What brings it is one of three things, and each needs something of its own:
 *
 * - The `tide` comes in over the floor and the walls turn to stone. `flooded` is the room with the sea in it, and `bare` the
 *   room with nothing standing in it, for what is behind a stone as it turns. Blue in its `parts` is all but the rugs.
 * - `headlights` go by outside, and wherever they have been, it is the other place. It has a neon sign, which catches last.
 *   Later on more `cars` go by, at these seconds. And now and then a parked one puts its lights on, and one of the two people in
 *   `people` is `seen` standing in them, first her and then him. There is a `glimpse`, then they are `there`, then they are
 *   `gone` and the sign with them, until it comes `back`. These are in seconds too, and want to be on the song's beat.
 * - A `flare`, as at the start of a reel of home movies, burns the walls away. `later` is the same place at dusk. The day goes
 *   down between the two times in `dusk`, the lights of the rides come on between those in `rides`, and there are `fireworks`
 *   from then on: all in seconds. Blue in its `parts` is the sea,
 *   and where there is no opening, the curtain that the breeze moves.
 */
export type Place = { there: string; parts: string } & (
  | { by: 'tide'; flooded: string; bare: string }
  | { by: 'headlights'; cars: number[]; people: string; seen: { glimpse: number; there: number; gone: number; back: number }[] }
  | { by: 'flare'; later: string; dusk: [number, number]; rides: [number, number]; fireworks: number }
);
export type Disc = {
  /** The name of its folder. */
  id: string;
  title: string;
  /** The front of its sleeve. */
  cover: string;
  /** How long it plays, in seconds, until the last of it has died away. */
  seconds: number;
  length: string;
  /** Its whole mix, played once through. */
  src: string;
  /** From when its last notes ring on in the room, in seconds, for a recording that lets go of them too soon. */
  lingers?: number;
  /** Brings it level with the others: they are all heard about as loud. */
  gain: number;
  /** What it does to the room: sinks it under water, turns it into a wet night in a film noir, or catches the end of the day. */
  light: 'water' | 'blinds' | 'sun';
  /**
   * What the projector throws while it plays, cut to the song. `tint` is the colour of its light, and `lettering` the hand
   * its title and The End are in, after its sleeve (_lib/titles.ts). It has a title first,
   * and the picture `opens` on a bar line; The End comes up over the last shot at `ends`, and once the last note has
   * been played, at `credits`, there is the `billing`: what each was, and who or what it was.
   */
  film: { src: string; colour: boolean; tint: [number, number, number]; lettering: 'serif' | 'heavy' | 'blocks'; opens: number; ends: number; credits: number; billing: [string, ...string[]][] };
  /** Words the projector burns into the film, and when. */
  words?: { from: number; to: number; lines: string[] }[];
  /** Where it takes you, if it takes you anywhere: the same room built as another place, which the walls turn into as it begins (_lib/place.ts). */
  place?: Place;
  desk: DeskSpec;
  /** How much of the daylight is left while it plays, 0 to 1. */
  day: number;
  /** The colour of the label in the middle of the record. */
  label: [number, number, number];
  /**
   * The back of its sleeve, in the colours of its front: the card, what is printed on it, and an ink for each instrument.
   * `painted` is a square picture for the card, if it has one. It is printed over in the front's heavy type, down its left
   * three fifths, so those have to be quiet, and in the same light as the front: a sleeve is printed in one go. Where the
   * picture has a pale sky, `sky` is the dark ink for the words on it.
   * `title` is the title's own lettering, cut out of the front, for a back with a picture (`dips` is how
   * far a letter such as a y goes under the line, against the title's size), and `lettering` is what goes
   * with it (sans if it isn't said). On a phone the instruments stand where the picture is `open`: above, in its sky, or
   * below (if it isn't said), under what is in its upper half. `across` is how far over the words may go, 0 to 1, where
   * something in the picture comes further in than usual.
   */
  back: { paper: string; ink: string; sky?: string; inks: string[]; painted?: string; title?: string; dips?: number; lettering?: 'sans' | 'serif'; open?: 'above' | 'below'; across?: number };
  /** How this record was made, and only this one. What every record shares is in the insert (_components/Insert.tsx). */
  notes: [string, string][];
  /** For someone who can't see the room. */
  room: string;
};
