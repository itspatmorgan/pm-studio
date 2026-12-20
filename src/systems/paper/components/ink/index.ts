// What a drawing on a canvas is drawn with, since it can't read the theme's tokens for itself. The same values as styles/theme.css:
// brown line and sand on paper, sand line on night. `stock` is sand as a surface, which a drawing fills with.

export type Ink = { bg: string; ink: string; stock: string };
/** One hue, shifted to look the same in both modes. A large area glows on black, so at night it's a step darker. A thin line fades
 *  there, so it keeps the full strength. */
export const SAND = { light: '#dccbad', dark: '#cebb9a', line: '#dccbad' } as const;
export const BROWN = '#4a3726';
export const BLACK = '#1b1510';
export const PAPER = '#faf8f4';
export const NIGHT = '#110d0a';
export const inks: { light: Ink; dark: Ink } = {
  light: { bg: PAPER, ink: BROWN, stock: SAND.light },
  dark: { bg: NIGHT, ink: SAND.line, stock: SAND.dark },
};
export const useInk = (dark: boolean): Ink => inks[dark ? 'dark' : 'light'];

/** The papers a tool can draw on, whatever mode the page around it is in. `line` draws, `words` are solid, `stock` fills. */
export const sheets = [
  { id: 'paper', name: 'Paper', dark: false, bg: PAPER, words: BLACK, line: BROWN, stock: SAND.light },
  { id: 'sand', name: 'Sand', dark: false, bg: SAND.light, words: BLACK, line: BROWN, stock: PAPER },
  { id: 'brown', name: 'Brown', dark: true, bg: BROWN, words: PAPER, line: SAND.line, stock: SAND.dark },
  { id: 'night', name: 'Night', dark: true, bg: NIGHT, words: '#f4eee4', line: SAND.line, stock: SAND.dark },
] as const;
export type Sheet = (typeof sheets)[number];
export const sheetOf = (id: string | null, dark: boolean): Sheet => sheets.find(s => s.id === id) ?? sheets[dark ? 3 : 0];
