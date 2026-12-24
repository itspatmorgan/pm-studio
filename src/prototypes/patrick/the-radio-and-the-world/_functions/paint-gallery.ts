// Paints the gallery wall the film is projected on, and keeps the painting. The lit room is painted from words; the dark
// room is the same picture with the lights turned off, so the two line up and the view can fade between them.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, imagePart, paint } from './_gemini';

const LIT = `A photograph, taken straight on at eye level with a normal lens, of one wall of a small, empty art gallery. Photorealistic, quiet, carefully composed, like an installation photograph in an exhibition catalogue.
- The wall is plain matte white plaster and fills almost the whole frame, flat and parallel to the camera, with faint texture. The right two thirds of the wall are completely bare.
- In the left third, mounted on the wall at chest height: a 1960s modernist wall-mounted hi-fi made of flat white and pale-grey metal modules in a strict grid: a record player under a clear lid with a black record on it, a control unit with a few small round knobs, and a flat perforated-metal speaker on each side. Minimal, functional, no visible brand, no lettering.
- Directly below it, a long low shelf in pale oak holding a row of about forty vinyl records standing upright in plain coloured sleeves, with one sleeve leaning face-out.
- A strip of pale polished concrete floor along the bottom eighth of the frame, with a soft reflection of the wall.
- Even, soft, cool daylight from above, as from a skylight. Gentle shadows under the hi-fi and the shelf.
No people. No text or lettering anywhere. No pictures on the wall. No border.`;

const DARK = `This exact photograph, with the gallery's lights turned off at night. It must line up exactly with the original: the same wall, the same hi-fi, shelf, records and floor in exactly the same places and sizes, the same camera position and framing. Only the light changes: the room is almost dark, a deep blue-black, with just enough faint cool light from the right to make out the shapes. One tiny warm amber pilot light glows on the hi-fi's control unit and throws a very small warm glow on the wall around it. Photorealistic. No people. No text or lettering. No border.`;

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['hosted-media/gallery'],
  published: false,
  input(body: unknown) {
    const { light, from } = (body ?? {}) as Record<string, unknown>;
    if (light !== 'lit' && light !== 'dark') throw new FunctionError('Say which to paint: lit or dark.');
    if (light === 'dark' && !imagePart(from)) throw new FunctionError('Send the lit painting to darken.');
    return { light, from: light === 'dark' ? (from as string) : null };
  },
  async run({ input: { light, from }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const parts = from ? [imagePart(from)!, { text: DARK }] : [{ text: LIT }];
    const image = await paint(secrets.GEMINI_API_KEY, parts, '16:9');
    const bytes = Uint8Array.from(atob(image.data), c => c.charCodeAt(0));
    const file = `hosted-media/gallery/${light}.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, bytes);
    return { file };
  },
});
