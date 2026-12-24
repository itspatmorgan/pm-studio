// Everything lettered on a film: its title before it, the words of the song under it, and The End and the credits after.
// It is drawn over the whole frame, white on nothing, and the projector throws it with the picture.
import type { Disc } from '../_records/record';

const WIDE = 1280;
const HIGH = 960;
const SERIF = 'Newsreader, Georgia, serif';
const SANS = 'Geist, "Helvetica Neue", Arial, sans-serif';
export const FACES = [`64px ${SERIF}`, `italic 64px ${SERIF}`, `600 64px ${SANS}`, `800 64px ${SANS}`];

const PAPER = '#fff';
/** The paints on the front of Child's Play, as light. */
const BLOCKS = ['#ffc233', '#f4553d', '#4d8dff', '#4fbf62', '#f4553d', '#ffc233', '#4d8dff', '#ffc233', '#f4553d', '#4fbf62'];

const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const during = (at: number, from: number, to: number) => ease((at - from) / 0.9) * (1 - ease((at - to + 0.8) / 0.8));

export type Lettering = 'title' | 'end' | 'credits';
/** What is on the film at a moment of the song besides its picture: how much of it, and how much of the picture is dark. */
export function billed({ film, seconds }: Disc, at: number): { card: Lettering | null; show: number; dark: number } {
  const { opens, ends, credits } = film;
  if (at < opens + 1) return { card: 'title', show: during(at, 0.3, opens), dark: 1 - ease((at - opens + 0.4) / 1.3) };
  if (at >= credits - 1) return { card: 'credits', show: during(at, credits, seconds - 0.2), dark: ease((at - credits + 1) / 0.9) };
  if (at >= ends) {
    const show = during(at, ends, credits - 1);
    return { card: 'end', show, dark: 0.3 * show };
  }
  return { card: null, show: 0, dark: 0 };
}

/** What a card says, for someone who can't see it. */
export const spoken = (disc: Disc, card: Lettering) =>
  card === 'title' ? `${disc.title}. Patrick Morgan` : card === 'end' ? 'The End' : disc.film.billing.map(([what, ...who]) => `${what}: ${who.join(', ')}`).join('. ');

export function signwriter() {
  const frame = document.createElement('canvas');
  frame.width = WIDE;
  frame.height = HIGH;
  const pen = frame.getContext('2d')!;
  const clear = () => {
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, WIDE, HIGH);
    pen.fillStyle = PAPER;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
  };

  /** Cut out by hand and set down one at a time, as on the sleeve. */
  const blocks = (text: string, y: number, size: number) => {
    pen.font = `800 ${size}px ${SANS}`;
    pen.textAlign = 'left';
    const gap = size * 0.03;
    const widths = [...text].map(letter => pen.measureText(letter).width + gap);
    let x = (WIDE - widths.reduce((a, b) => a + b, 0)) / 2;
    let n = 0;
    [...text].forEach((letter, i) => {
      if (letter !== ' ') {
        pen.save();
        pen.translate(x + widths[i]! / 2, y - size * 0.35);
        pen.rotate(Math.sin(i * 2.4) * 0.05);
        pen.fillStyle = BLOCKS[n++ % BLOCKS.length]!;
        pen.fillText(letter, -widths[i]! / 2, size * 0.35 + Math.sin(i * 1.7) * size * 0.025);
        pen.restore();
      }
      x += widths[i]!;
    });
    pen.fillStyle = PAPER;
    pen.textAlign = 'center';
  };

  /** The title and The End are in the lettering of the record's own sleeve. */
  const big = (disc: Disc, text: string, under?: string) => {
    if (disc.film.lettering === 'heavy') {
      const size = under ? 330 : 190;
      pen.textAlign = 'left';
      pen.font = `800 ${size}px ${SANS}`;
      pen.letterSpacing = `${-size * 0.045}px`;
      pen.fillText(text, 84, HIGH - 110);
      const wide = pen.measureText(text).width;
      pen.letterSpacing = '0px';
      pen.font = `600 50px ${SANS}`;
      if (under) pen.fillText(under, 84 + wide + 26, HIGH - 110);
    } else if (disc.film.lettering === 'blocks') {
      blocks(text, HIGH / 2 + 40, 176);
      pen.font = `500 44px ${SANS}`;
      if (under) pen.fillText(under, WIDE / 2, HIGH / 2 + 150);
    } else {
      pen.font = `400 ${under ? 128 : 136}px ${SERIF}`;
      pen.fillText(text, WIDE / 2, HIGH / 2 + 10, WIDE - 140);
      pen.font = `italic 400 54px ${SERIF}`;
      if (under) pen.fillText(under, WIDE / 2, HIGH / 2 + 104);
    }
  };

  const roll = (disc: Disc) => {
    const face = disc.film.lettering === 'serif' ? SERIF : SANS;
    const line = 72;
    const between = 64;
    const tall = disc.film.billing.reduce((sum, [, ...who]) => sum + 54 + who.length * line + between, -between);
    let y = (HIGH - tall) / 2 + 34;
    for (const [what, ...who] of disc.film.billing) {
      pen.fillStyle = '#a8a8a8';
      pen.font = `400 44px ${face}`;
      pen.fillText(what, WIDE / 2, y);
      y += 66;
      pen.fillStyle = PAPER;
      pen.font = `${face === SERIF ? 400 : 600} 58px ${face}`;
      for (const name of who) {
        pen.fillText(name, WIDE / 2, y, WIDE - 100);
        y += line;
      }
      y += between - 12;
    }
  };

  return {
    frame,
    card(disc: Disc, which: Lettering) {
      clear();
      if (which === 'title') big(disc, disc.title, 'Patrick Morgan');
      else if (which === 'end') big(disc, 'The End');
      else roll(disc);
    },
    /** The words of the song, low in the frame. */
    words(lines: string[]) {
      clear();
      pen.textBaseline = 'middle';
      let size = lines.length > 1 ? 68 : 72;
      pen.font = `italic ${size}px ${SERIF}`;
      // A long line is set smaller, never squeezed.
      size *= Math.min(1, (WIDE - 110) / Math.max(1, ...lines.map(text => pen.measureText(text).width)));
      pen.font = `italic ${size}px ${SERIF}`;
      lines.forEach((text, i) => pen.fillText(text, WIDE / 2, HIGH * 0.825 + (i - (lines.length - 1) / 2) * size * 1.25));
    },
  };
}
