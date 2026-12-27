// The records on the wall, for choosing one. Three hang there at a time, however many there are: the row slides, and only
// those in view are drawn. Here is where each hangs in the photograph, and the one picture their covers and names are
// drawn into for the shader to hang there.
import ledge from '../_components/ledge.webp';
import { RECORDS } from '../_records';

const CELL = 640;
const NAMES = 213;
/** The oak ledge they stand on, painted: a strip along the foot of the picture. */
const LEDGE = 59;
/** The photograph is this much wider than it is tall. */
export const PHOTO = 16 / 9;
/** How many are in view, and how many places the picture has: one more, for the one arriving as another leaves. */
export const VIEW = 3;
export const SLOTS = 4;
/** How far the row can slide, in records. */
export const LAST = Math.max(0, RECORDS.length - VIEW);

/** Where one hangs, `from` places from the middle: side by side on the bare wall, or in a column with the names beside. */
export const hangAt = (from: number, narrow: boolean) =>
  narrow ? { u: 0.615, v: 0.41 + from * 0.152, half: 0.066 } : { u: 0.655 + from * 0.099, v: 0.4, half: 0.074 };
/** The ledge under a row of them: where its middle is, and half its length against half a sleeve. */
export const LEDGE_AT = { ...hangAt(0, false), long: ((Math.min(VIEW, RECORDS.length) - 1) / 2) * ((0.099 * PHOTO) / 0.074) + 1.22 };
/** How far one is from the middle, with the row slid to `row`. */
export const fromMiddle = (i: number, row: number) => i - row - (Math.min(VIEW, RECORDS.length) - 1) / 2;
/** Where to stand to see them: which way to look, and how much of the photograph to take in. */
export const lookAt = (narrow: boolean) => (narrow ? { u: 0.655, v: 0.425, wide: 0.172, high: 0.56 } : { u: 0.655, v: 0.415, wide: 0.345, high: 0.36 });

export class Sleeves {
  private picture = document.createElement('canvas');
  private pen: CanvasRenderingContext2D;
  /** Which record is in each place of the picture. */
  private held: (number | null)[] = Array.from({ length: SLOTS }, () => null);
  private covers = new Map<number, HTMLImageElement>();
  private wood = new Image();
  private done: (picture: HTMLCanvasElement) => void;

  constructor(done: (picture: HTMLCanvasElement) => void) {
    this.done = done;
    this.picture.width = CELL * SLOTS;
    this.picture.height = CELL + NAMES + LEDGE;
    this.pen = this.picture.getContext('2d')!;
    this.wood.onload = () => {
      this.pen.drawImage(this.wood, 0, CELL + NAMES, CELL * SLOTS, LEDGE);
      done(this.picture);
    };
    this.wood.src = ledge;
    // The typefaces may still be on their way; letter them again once they are here.
    void Promise.all([document.fonts.load('66px Newsreader'), document.fonts.load("38px 'Geist Variable'")]).then(
      () => {
        this.held.forEach((i, slot) => i !== null && this.draw(i, slot));
        done(this.picture);
      },
      () => {},
    );
  }

  /** Puts these records in the picture, each in its own place, if they aren't there already. */
  hold(records: number[]) {
    let changed = false;
    for (const i of records) {
      const slot = i % SLOTS;
      if (this.held[slot] === i) continue;
      this.held[slot] = i;
      this.draw(i, slot);
      changed = true;
    }
    if (changed) this.done(this.picture);
  }

  private draw(i: number, slot: number) {
    const { pen } = this;
    const disc = RECORDS[i]!;
    let cover = this.covers.get(i);
    if (!cover) {
      cover = new Image();
      cover.onload = () => {
        if (this.held[slot] !== i) return;
        this.draw(i, slot);
        this.done(this.picture);
      };
      cover.src = disc.cover;
      this.covers.set(i, cover);
    }
    pen.fillStyle = '#cfc2a8';
    pen.fillRect(slot * CELL, 0, CELL, CELL);
    if (cover.complete && cover.naturalWidth) pen.drawImage(cover, slot * CELL, 0, CELL, CELL);
    pen.fillStyle = '#000';
    pen.fillRect(slot * CELL, CELL, CELL, NAMES);
    pen.fillStyle = '#fff';
    pen.textBaseline = 'alphabetic';
    pen.font = '400 66px Newsreader, Georgia, serif';
    pen.fillText(disc.title, slot * CELL + 6, CELL + 70, CELL - 20);
    pen.font = "400 38px 'Geist Variable', ui-sans-serif, system-ui, sans-serif";
    pen.fillText(disc.length, slot * CELL + 8, CELL + 128);
  }
}
