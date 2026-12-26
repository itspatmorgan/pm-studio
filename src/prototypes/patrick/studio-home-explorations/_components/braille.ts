// Words as braille on a grid. A letter is two dots across and three down, as in Patrick's mark, which is a P, and Design
// Studio's, which is a D with a cursor in the place braille leaves empty. So "PM Studio" has both of their logos in it.

/** Each letter's dots, by their numbers in braille: 1 to 3 down the left, 4 to 6 down the right. UADS's Pixel Field has the same
    table, but comes with its pictures, which the front page shouldn't wait for. */
const DOTS: Record<string, string> = {
  a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134',
  n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346',
  y: '13456', z: '1356',
};

/** How many letters go across and down before the oldest give way. */
export const ACROSS = 4;
export const DOWN = 3;
/** A letter and the space after it, in places. */
const WIDE = 3;
const TALL = 4;
export const COLS = ACROSS * WIDE - 1;
export const ROWS = DOWN * TALL - 1;

export type Place = { col: number; row: number };
export type Setting = { pixels: Place[]; cursor: Place };

/** The name at rest, one line to a row: a P leads the first, and a D the last. */
export const NAME = 'pm\nstu\ndio';

/** Where each dot of the words goes, and where the cursor is: in the D when it's the name, and after the last letter when it's typed. */
export function set(words: string): Setting {
  const named = words === NAME;
  const lines = named
    ? words.split('\n')
    : ([...words.toLowerCase()].filter(c => c in DOTS).slice(-(ACROSS * DOWN - 1)).join('').match(new RegExp(`.{1,${ACROSS}}`, 'g')) ?? []);
  const pixels = lines.flatMap((line, down) =>
    [...line].flatMap((letter, across) =>
      [...DOTS[letter]!].map(Number).map(dot => ({ col: across * WIDE + (dot > 3 ? 1 : 0), row: down * TALL + ((dot - 1) % 3) })),
    ),
  );
  if (named) return { pixels, cursor: { col: 0, row: 2 * TALL + 1 } };
  const count = lines.join('').length;
  return { pixels, cursor: { col: (count % ACROSS) * WIDE, row: Math.floor(count / ACROSS) * TALL } };
}
