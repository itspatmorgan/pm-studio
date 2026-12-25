export type Finalist = { id: number; idea: string; moves: string; doubt: string };

/** The mark: the first finalist, redrawn on its grid. */
export const CHOSEN = 151;

/** The marks it was chosen from, the strongest first. */
export const finalists: Finalist[] = [
  {
    id: 138,
    idea: 'Three pixels are a D in braille, as four are the P in my own mark. In braille the fourth place is empty. Here it’s yours: a cursor, aimed the way the pixels already point.',
    moves: 'The cursor clicks, and the pixels answer in turn.',
    doubt: 'Cursors are on a lot of design tools. It’s the braille D around it that isn’t.',
  },
  {
    id: 144,
    idea: 'The same three pixels, small, as the handles around a curve. A corner being rounded: the first thing anyone does in a design tool, and one line of code.',
    moves: 'The curve is drawn out, and takes its handles with it.',
    doubt: 'Less plainly a D, and quieter. It asks for a second look before it says anything.',
  },
  {
    id: 134,
    idea: 'A D made from code: a square bracket on one side, a round one on the other, and a pixel between them. The square side is the build and the round side is the design.',
    moves: 'The brackets part, and the pixel becomes a caret that blinks.',
    doubt: 'It’s the most literal D of the set, and has the most parts to keep clear at tab size.',
  },
  {
    id: 149,
    idea: 'The braille D’s pixels already look like the head of an arrow, so this gives them a shaft. It says open, which is what the button in the head does.',
    moves: 'The arrow draws back and goes.',
    doubt: 'An arrow up and to the right means “opens elsewhere” all over the web, so it’s a better button than a name.',
  },
  {
    id: 147,
    idea: 'A D as a design tool draws one: a path through three points.',
    moves: 'The points light in turn.',
    doubt: 'Every vector tool has drawn this. The points and the line close up when it’s small.',
  },
  {
    id: 57,
    idea: 'The four panes, two of them round, kept from the round before to hold the new ones against.',
    moves: 'The round side is set in place a part at a time. It no longer opens into a window.',
    doubt: 'It can look like a flag, and four panes in a square is ground Microsoft holds.',
  },
];
