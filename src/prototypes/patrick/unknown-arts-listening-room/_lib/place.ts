// Where a record takes you. The room stays where it is and so does everything in it, but the building round it changes: the
// tide comes in over the floor, and the walls turn, stone by stone, from the player outward. It keeps the film's own marks,
// so that all of it arrives together: the needle comes down and so does the sea, the walls turn while the title is up, and
// the last of them is over as the picture opens. At The End they turn back, and the tide goes out under the credits.
import type { Disc, Place } from '../_records/record';

/** Each picture's size where they are put together: four in one, since a phone may read only eight at a time. */
const WIDE = 1600;
const HIGH = 900;

const between = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (at: number, from: number, to: number) => between((at - from) / (to - from));

/** How long the tide takes to come in, and the least the walls and the tide take when the needle is moved or lifted, in seconds. */
const COMES = 3.8;
const HURRIES = 2.2;

/** The place's pictures, in one: the place, the room flooded, the room bare, and what is what. */
export async function painted({ there, flooded, bare, parts }: Place) {
  const four = await Promise.all(
    [there, flooded, bare, parts].map(async src => {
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
  four.forEach((image, i) => pen.drawImage(image, (i % 2) * WIDE, Math.floor(i / 2) * HIGH, WIDE, HIGH));
  return sheet;
}

/** How far the change has got: the tide, and the walls, each 0 to 1. */
export class Turning {
  tide = 0;
  walls = 0;

  /** `at` is how far into the record it is, or null before its first note. With no record, or one that goes nowhere, it all goes back. */
  follow(disc: Disc | null, at: number | null, dt: number) {
    const film = disc?.place && disc.film;
    const tide = !film ? 0 : at === null ? 1 : 1 - ramp(at, film.credits - 1.2, disc!.seconds - 1.2);
    const walls = !film || at === null ? 0 : Math.min(ramp(at, 0, film.opens + 0.5), 1 - ramp(at, film.ends, film.credits - 0.4));
    this.tide = toward(this.tide, tide, dt / (film ? COMES : HURRIES));
    this.walls = toward(this.walls, walls, dt / HURRIES);
  }
}
const toward = (from: number, to: number, by: number) => (Math.abs(to - from) <= by ? to : from + Math.sign(to - from) * by);
