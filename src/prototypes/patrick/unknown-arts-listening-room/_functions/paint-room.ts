// Paints the house's room as it was in one year, and keeps the painting. The first year is painted from words; every later
// one is the first painting repainted, so the wall, the window and the piano stay where they are and only the years move.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, imagePart, paint } from './_gemini';

const STYLE = `Painted in gouache on warm paper with visible brushwork, like a mid-century book illustration: a muted palette of ink brown, sand and a little rust, deep soft shadows. No people. No text, no lettering, no border.`;

const FIRST = `A wide interior painting, seen straight on at eye level: one wall of a modest family living room at night in 1958.
- Left: an upright piano against the wall, its lid closed, sheet music on the stand and one small framed photograph on top.
- Centre: a tall sash window with heavy curtains half open. It is night outside and there is rain on the glass.
- Right: a low wooden sideboard with an old valve radio on it, its dial glowing amber, a table lamp with a fabric shade, and an armchair beside it.
- A worn patterned rug on wooden floorboards across the foreground.
The room is lit only by the table lamp and the radio's dial: warm pools of light and deep shadow, quiet and a little melancholy, as a room is remembered.
${STYLE}`;

const SAME = `Repaint this exact painting of a room as the same room in a later year. It must line up with the original: the same wall, the same window in the same place and size, the same upright piano in the same place, the same viewpoint, framing, night and rain, and the same two sources of light in the same places. Keep the same painting style. Change only what the years would change:`;

const LATER: Record<string, string> = {
  '1974': `${SAME}
It is 1974. The wallpaper is now a bold ochre and brown pattern. The curtains are thicker and orange-brown. The valve radio has been replaced, in the same spot, by a silver hi-fi receiver with a long glowing dial. The lamp has a wide drum shade, the armchair is low and corduroy, the rug is a deep shag. There are more framed photographs on the piano now.
${STYLE}`,
  '1996': `${SAME}
It is 1996 and the family is moving out. The walls are plain and pale, with lighter rectangles where pictures used to hang. The curtains are gone, so the bare window shows the rain. The piano is still there, half covered with a dust sheet, one photograph left on it. Cardboard boxes are stacked where the armchair was. On the sideboard, in the same spot as the radio, a small black portable stereo with a glowing display is still playing. A bare floor lamp gives the only other light. The rug is rolled up against the wall.
${STYLE}`,
};

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['hosted-media/rooms'],
  published: false,
  input(body: unknown) {
    const { year, from } = (body ?? {}) as Record<string, unknown>;
    if (year !== '1958' && year !== '1974' && year !== '1996') throw new FunctionError('Say which year to paint: 1958, 1974 or 1996.');
    if (year !== '1958' && !imagePart(from)) throw new FunctionError('Send the 1958 painting to repaint.');
    return { year, from: year === '1958' ? null : (from as string) };
  },
  async run({ input: { year, from }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const parts = from ? [imagePart(from)!, { text: LATER[year]! }] : [{ text: FIRST }];
    const image = await paint(secrets.GEMINI_API_KEY, parts, '16:9');
    const bytes = Uint8Array.from(atob(image.data), c => c.charCodeAt(0));
    const file = `hosted-media/rooms/${year}.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, bytes);
    return { file };
  },
});
