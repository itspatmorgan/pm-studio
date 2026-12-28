import { Frame, type FormatId } from '@module/visuals';
import { sheets, type Sheet } from '@/systems/uads/components/ink';
import { Drawing, type Draw } from './drawing';

/** UADS's papers by name. A profile picture is one file for light and dark, so it's printed on one of these and not the page's. */
export const paper = (id: Sheet['id']) => sheets.find(s => s.id === id)!;

// A profile banner: one drawing from edge to edge and no words, since the name, the headline and the links are right under it.
export function Banner({ format, draw, on }: { format: FormatId; draw: Draw; on: Sheet['id'] }) {
  const sheet = paper(on);
  return <Frame format={format} style={{ background: sheet.bg }}><Drawing draw={draw} sheet={sheet} /></Frame>;
}
