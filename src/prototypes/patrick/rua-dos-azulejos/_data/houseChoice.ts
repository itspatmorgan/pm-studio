// What's been chosen for a new house, and what that asks the model to paint.
import { ERAS } from './eras';
import { PICTURES } from './pictures';

export interface HouseChoice {
  /** One tradition, or two while blending. */
  styleIds: string[];
  blending: boolean;
  /** A picture's ID, your own words or drawing, or a surprise. Words and a drawing are kept while a picture is chosen. */
  subject: 'surprise' | 'own' | (string & {});
  words: string;
  drawing: string | null;
  /** Colors to use instead of the tradition's own, when there are any. */
  colors: string[];
}

export const FIRST_CHOICE: HouseChoice = {
  styleIds: [ERAS[0]!.id],
  blending: false,
  subject: 'surprise',
  words: '',
  drawing: null,
  colors: [],
};

/** What the model is asked to paint: a picture, or your own words and drawing. Both empty is a surprise. */
export function subjectOf(choice: HouseChoice): { prompt: string; drawing: string | null } {
  if (choice.subject === 'own') return { prompt: choice.words.trim(), drawing: choice.drawing };
  return { prompt: PICTURES.find(picture => picture.id === choice.subject)?.prompt ?? '', drawing: null };
}
