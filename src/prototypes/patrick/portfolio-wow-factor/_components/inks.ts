import { createContext, useContext } from 'react';

// What everything drawn is drawn with. On its own a drawing keeps the Pattern Engine's browns, as the explorations were made. The
// site hands down the brand's two inks instead: black with gold laid in on paper, and gold line on black.

export type Ink = { bg: string; ink: string; gold: string };
export const GOLD = { light: '#d9a53a', dark: '#e0b563' } as const;
export const BLACK = '#14110d';
export const PAPER = '#faf8f4';
export const brandInks: { light: Ink; dark: Ink } = {
  light: { bg: PAPER, ink: BLACK, gold: GOLD.light },
  dark: { bg: '#0b0806', ink: GOLD.dark, gold: GOLD.dark },
};
export const Inks = createContext<typeof brandInks | null>(null);
export const useInk = (dark: boolean): Ink | null => useContext(Inks)?.[dark ? 'dark' : 'light'] ?? null;
/** The same, as the Pattern Engine takes it. */
export const usePatternInks = () => useContext(Inks) ?? undefined;
