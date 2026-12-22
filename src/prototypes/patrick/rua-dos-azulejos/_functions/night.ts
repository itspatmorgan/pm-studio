// Photographs a finished house again at night, with some of its windows lit. _lib/litWindows.ts keeps only those.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, generateImage, imagePart } from './_gemini';

const PROMPT = `Relight this exact photograph of a house front to DEEP NIGHT, with people at home. It must overlay the original pixel for pixel: same framing, tiles, windows, shutters, balconies, plants, door, roof and pavement, every edge in exactly the same place and size. Add, remove and move nothing. Change ONLY the light.
- The front is dark, in cool, dim, even night light with no sun and no shadows cast by the sun.
- About half of the windows are lit from inside and the rest are dark, in an irregular, natural pattern across the floors. The lit ones glow warm amber through the same glass, curtains and shutters that are there now, each a little different: one bright, one dim behind a curtain, one a low lamp deeper in the room. You see soft interior light, not people or furniture in detail.
- Lit windows spill a little warm light on their own frames, sills and balconies, nothing more.
- No street lamps. The sky above the roof is nearly black.
Photorealistic 35mm film photograph with natural grain.`;

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: [],
  published: { perPass: 1, shares: [] },
  input(body: unknown) {
    const { photoDataUrl } = (body ?? {}) as Record<string, unknown>;
    if (!imagePart(photoDataUrl)) throw new FunctionError('Send the house to photograph at night.');
    return { photoDataUrl: photoDataUrl as string };
  },
  async run({ input: { photoDataUrl }, secrets, spend }) {
    await spend(CENTS_AN_IMAGE);
    return { nightDataUrl: await generateImage(secrets.GEMINI_API_KEY, [imagePart(photoDataUrl)!, { text: PROMPT }]) };
  },
});
