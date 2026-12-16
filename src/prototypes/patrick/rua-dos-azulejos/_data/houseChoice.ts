// What's been chosen for a new house, and what that asks the model to paint.
import { ERAS } from './eras';
import { paintsPictures } from './painted';
import { patternsOf } from './patterns';
import { PICTURES, type Picture } from './pictures';

export interface HouseChoice {
  /** One tradition, or two while blending. */
  styleIds: string[];
  blending: boolean;
  /** A picture's or pattern's ID, your own words or drawing, or the tradition's own tile. Words and a drawing are kept meanwhile. */
  subject: 'traditional' | 'own' | (string & {});
  words: string;
  /** Its strokes (drawing.ts). */
  drawing: string | null;
  /** Colors to use instead of the tradition's own, when there are any. */
  colors: string[];
}

export const FIRST_CHOICE: HouseChoice = {
  styleIds: [ERAS[0]!.id],
  blending: false,
  subject: 'traditional',
  words: '',
  drawing: null,
  colors: [],
};

/** What these traditions would put on a tile: pictures, or patterns where they never painted a picture. */
export const motifsOf = (styleIds: string[]): Picture[] =>
  paintsPictures(styleIds) ? PICTURES : patternsOf(styleIds);

/** The picture or pattern chosen. One that another tradition offered doesn't count, so the tradition's own tile is used. */
export const motifOf = (choice: HouseChoice) => motifsOf(choice.styleIds).find(motif => motif.id === choice.subject);

/**
 * Whose tiles the picture, pattern or drawing goes on. In a blend it's only one tradition's, so the other keeps its own
 * tile beside it: the one that painted pictures, or that had this pattern. Null when every tile is a tradition's own.
 */
export function wearerOf(choice: HouseChoice): string | null {
  const motif = motifOf(choice);
  if (!motif && !(choice.subject === 'own' && (choice.drawing || choice.words.trim()))) return null;
  const { styleIds } = choice;
  return (
    styleIds.find(id => paintsPictures([id])) ??
    styleIds.find(id => motif && patternsOf([id]).some(pattern => pattern.id === motif.id)) ??
    styleIds.at(-1)!
  );
}

/** What the model is asked to paint: a picture or pattern, or your own words and drawing's strokes. Both empty means the tradition's own tile. */
export function subjectOf(choice: HouseChoice): { prompt: string; drawing: string | null } {
  if (choice.subject === 'own') return { prompt: choice.words.trim(), drawing: choice.drawing };
  return { prompt: motifOf(choice)?.prompt ?? '', drawing: null };
}

/** A house in a few words: "Star in Pombaline", or just its tradition. */
export function houseName(choice: HouseChoice): string {
  const wearer = wearerOf(choice);
  // The picture's own tradition first, so it reads as what it is: "Swallow in Blue and White, with Pattern Carpets".
  const ids = wearer ? [wearer, ...choice.styleIds.filter(id => id !== wearer)] : choice.styleIds;
  const traditions = ids.map(id => ERAS.find(era => era.id === id)!.name).join(wearer ? ', with ' : ' with ');
  const what = choice.subject === 'own' && choice.drawing ? 'A drawing' : motifOf(choice)?.name;
  return what ? `${what} in ${traditions}` : traditions;
}
