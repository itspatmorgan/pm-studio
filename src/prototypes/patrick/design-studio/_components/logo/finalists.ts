import type { Panes } from './panes';

export type Finalist = { id: number; idea: string; doubt: string; /** The panes it's made of, for the ones that move. */ panes?: Panes };

/** The marks still in the running, the strongest first. */
export const finalists: Finalist[] = [
  {
    id: 57,
    idea: 'A studio window that happens to be a D. Its panes are the size and spacing of the pixels in my own mark, so the two are a pair: a P in pixels and a D in panes. Pointed at in the head, the round side squares off and it’s a plain window.',
    doubt: 'Four panes in a square is ground Microsoft holds. The round side has to do all the work of setting it apart.',
    panes: [null, 'top-right', null, 'bottom-right'],
  },
  {
    id: 82,
    idea: 'A studio with a north light roof, made of four parts: two of one, two of another. It’s a place and a system at once, with no letter to decode, and it squares off into a window too.',
    doubt: 'The two roofs can read as opening quotation marks, most of all when they’re small.',
    panes: ['top-left', 'top-left', null, null],
  },
  {
    id: 31,
    idea: 'One building, one slanted roof, one lit pixel. It’s the simplest of them and the easiest to draw from memory.',
    doubt: 'A house shape can say property, or a home button. The slant has to stay steep.',
  },
  {
    id: 73,
    idea: 'A pair of dividers that’s also someone walking: the tool and the person who uses it, in three strokes. The head is a pixel.',
    doubt: 'Narrow, so it’s small beside round and square icons, and it can read as an A or a person on a sign.',
  },
  {
    id: 76,
    idea: 'A D that begins in rough steps and ends in one clean curve, from first sketch to production.',
    doubt: 'The steps close up at tab size, and the idea goes with them.',
  },
  {
    id: 70,
    idea: 'Three feathers in order, from the wings Daedalus made. The most alive of the set, and the closest to the drawings on my site.',
    doubt: 'Wings belong to airlines and couriers, and this one is more about my site than about the product.',
  },
];
