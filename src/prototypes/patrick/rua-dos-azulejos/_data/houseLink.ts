// A house as the end of a link, such as "45~star~1f4e9e-f0bf2f~~Ana": traditions, what's on the tile, colors, drawing and
// name. Everything a house needs is in the link, so nothing about it is stored anywhere.
import { isHex, MOST_COLORS } from './colors';
import { isDrawing } from './drawing';
import { ERAS } from './eras';
import { FIRST_CHOICE, type HouseChoice, motifOf } from './houseChoice';

export const MOST_NAME = 28;

export interface SharedHouse {
  choice: HouseChoice;
  name: string;
}

export function encodeHouse({ choice, name }: SharedHouse): string {
  const own = choice.subject === 'own' && choice.drawing;
  return [
    choice.styleIds.map(id => ERAS.findIndex(era => era.id === id)).join(''),
    own ? 'own' : (motifOf(choice)?.id ?? ''),
    choice.colors.map(hex => hex.slice(1)).join('-'),
    own ? choice.drawing : '',
    name.trim().slice(0, MOST_NAME).replaceAll('~', ''),
  ].join('~');
}

/** Reads a link's house, or null when it doesn't hold one. */
export function decodeHouse(text: string | null): SharedHouse | null {
  if (!text) return null;
  const [styles = '', subject = '', colors = '', drawing = '', name = ''] = text.split('~');
  const styleIds = [...new Set(styles)].slice(0, 2).flatMap(at => ERAS[Number(at)]?.id ?? []);
  if (!styleIds.length) return null;
  const own = subject === 'own' && isDrawing(drawing);
  return {
    choice: {
      ...FIRST_CHOICE,
      styleIds,
      blending: styleIds.length > 1,
      subject: own ? 'own' : subject && subject !== 'own' ? subject : 'traditional',
      drawing: own ? drawing : null,
      colors: colors
        .split('-')
        .map(hex => `#${hex}`)
        .filter(isHex)
        .slice(0, MOST_COLORS),
    },
    name: name.slice(0, MOST_NAME),
  };
}
