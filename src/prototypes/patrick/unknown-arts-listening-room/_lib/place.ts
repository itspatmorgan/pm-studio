// Where a record takes you. The room stays where it is and so does everything in it, but the building round it changes. What
// brings the change is the record's own: a tide that turns the walls to stone, a car going by outside, a flare of sun. It
// keeps the film's own marks, so that all of it arrives together: it starts as the needle comes down, happens while the
// title is up, and is over as the picture opens. At The End it all goes back.
import type { Disc, Place } from '../_records/record';

/** Each picture's size where they are put together: four in one, since a phone may read only eight at a time. */
const WIDE = 1600;
const HIGH = 900;

const between = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (at: number, from: number, to: number) => between((at - from) / (to - from));

/** How long the tide takes to come in, and the least the walls and the tide take when the needle is moved or lifted, in seconds. */
const COMES = 3.8;
const HURRIES = 2.2;

/** What the shader calls each way of getting there. */
export const BY = { tide: 0, headlights: 1, flare: 2 } as const satisfies Record<Place['by'], number>;

/** The place's pictures, in one, each where the shader looks for it: the place, the room flooded or the place later on, the room bare, and what is what. */
export async function painted(place: Place) {
  const second = place.by === 'tide' ? place.flooded : place.by === 'flare' ? place.later : null;
  const four = await Promise.all(
    [place.there, second, place.by === 'tide' ? place.bare : null, place.parts].map(async src => {
      if (!src) return null;
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }),
  );
  const sheet = document.createElement('canvas');
  sheet.width = WIDE * 2;
  sheet.height = HIGH * 2;
  const pen = sheet.getContext('2d')!;
  four.forEach((image, i) => image && pen.drawImage(image, (i % 2) * WIDE, Math.floor(i / 2) * HIGH, WIDE, HIGH));
  return sheet;
}

/** How far the change has got: the tide, and the walls, each 0 to 1. Then what goes on in the place itself. */
export class Turning {
  tide = 0;
  walls = 0;
  /** The neon sign: out as the lights go, and the last thing to come on. */
  neon = 1;
  /** How far the day has gone down, how many of the rides' lights are on, and how long there have been fireworks, in seconds. */
  dusk = 0;
  rides = 0;
  fireworks = 0;
  /** Another car going by, and someone at the windows: how far across, 0 to 1, or -1 when there is nobody. */
  car = -1;
  someone = -1;

  /** Whether the room is all its own again, so that another place can be got ready. */
  get back() {
    return this.tide === 0 && this.walls === 0;
  }

  /** `at` is how far into the record it is, or null before its first note. With no record, or one that goes nowhere, it all goes back. */
  follow(disc: Disc | null, at: number | null, dt: number) {
    const place = disc?.place;
    const film = place && disc.film;
    const tide = !film || place.by !== 'tide' ? 0 : at === null ? 1 : 1 - ramp(at, film.credits - 1.2, disc.seconds - 1.2);
    // The fireworks have the end of the picture to themselves before the flare comes back.
    const back = film ? film.ends + (place.by === 'flare' ? 2.6 : 0) : 0;
    const walls = !film || at === null ? 0 : Math.min(ramp(at, 0, film.opens + 0.5), 1 - ramp(at, back, film.credits - (place.by === 'flare' ? -1.6 : 0.4)));
    this.tide = toward(this.tide, tide, dt / (film ? COMES : HURRIES));
    this.walls = toward(this.walls, walls, dt / HURRIES);

    // The sign has two goes at coming on. It dies as the car that takes the place away turns in.
    const lit = !film || place.by !== 'headlights' ? 1 : at === null || at > film.ends ? 0 : at < film.opens ? (at > film.opens - 0.55 && at < film.opens - 0.4 ? 0.7 : 0) : 1;
    this.neon = toward(this.neon, lit, dt * (lit === 1 && !film ? 1 : 9));
    const passing = (when: number[], takes: number) => (at === null || place?.by !== 'headlights' ? undefined : when.map(from => (at - from) / takes).find(far => far >= 0 && far < 1)) ?? -1;
    this.car = passing(place?.by === 'headlights' ? place.cars : [], 4.2);
    this.someone = passing(place?.by === 'headlights' ? place.someone : [], 9);
    // Until the walls are back, it stays whatever time of day it had got to.
    if (place?.by !== 'flare' || at === null) return;
    this.dusk = toward(this.dusk, ramp(at, ...place.dusk), dt / HURRIES);
    this.rides = toward(this.rides, ramp(at, ...place.rides), dt / HURRIES);
    this.fireworks = Math.max(0, at - place.fireworks);
  }
}
const toward = (from: number, to: number, by: number) => (Math.abs(to - from) <= by ? to : from + Math.sign(to - from) * by);
