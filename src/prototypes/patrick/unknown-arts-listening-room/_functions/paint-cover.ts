// Paints the front of a record's sleeve, as a worn copy found in a shop's bins. One request, one image.
// Called by _making/sleeve.py with the picture its record describes; what every sleeve shares is here.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, paint } from './_gemini';

const COPY = `The image is a flat, square, straight-on scan of the front of one used 12-inch LP sleeve, and nothing else: the sleeve fills the whole square edge to edge, with no background, no table, no shadow around it, no perspective and no record showing. It is a real, handled copy found at the back of a small record shop: matte uncoated card, slightly faded inks, print grain, slight misregistration, a faint circular ring worn into it by the record inside, softened white edges and corners. The wear is light and beautiful; the design is what you see. It looks like a private pressing by an unknown artist on a tiny label, designed by someone with extraordinary taste: the kind of cover that makes a collector stop flipping. Original artwork, not resembling any existing album. The only lettering is exactly what is quoted here, spelled exactly so, once each. No barcode, no logos, no price sticker, no other words or numbers.`;

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['_records'],
  published: false,
  input(body: unknown) {
    const { record, picture } = (body ?? {}) as Record<string, unknown>;
    if (typeof record !== 'string' || !/^[a-z0-9-]{1,60}$/.test(record)) throw new FunctionError('Say which record, by the name of its folder in _records.');
    if (typeof picture !== 'string' || !picture.trim() || picture.length > 4000) throw new FunctionError('Describe the picture on its sleeve, in up to 4,000 characters.');
    return { record, picture };
  },
  async run({ input: { record, picture }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const image = await paint(secrets.GEMINI_API_KEY, [{ text: `${COPY}\n\nThe record: ${picture}` }], '1:1');
    const file = `_records/${record}/hosted-media/sleeve-painted.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, Uint8Array.from(atob(image.data), c => c.charCodeAt(0)));
    return { file };
  },
});
