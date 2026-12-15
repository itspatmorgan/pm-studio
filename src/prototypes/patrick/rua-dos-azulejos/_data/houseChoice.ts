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

/** What the model is asked to paint: a picture or pattern, or your own words and drawing's strokes. Both empty means the tradition's own tile. */
export function subjectOf(choice: HouseChoice): { prompt: string; drawing: string | null } {
  if (choice.subject === 'own') return { prompt: choice.words.trim(), drawing: choice.drawing };
  return { prompt: motifOf(choice)?.prompt ?? '', drawing: null };
}

/** A house in a few words: "Star in Pombaline", or just its tradition. */
export function houseName(choice: HouseChoice): string {
  const traditions = choice.styleIds.map(id => ERAS.find(era => era.id === id)!.name).join(' with ');
  const what = choice.subject === 'own' && choice.drawing ? 'A drawing' : motifOf(choice)?.name;
  return what ? `${what} in ${traditions}` : traditions;
}
