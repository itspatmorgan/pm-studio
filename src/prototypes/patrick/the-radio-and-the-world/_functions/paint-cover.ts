// Paints the front of a record's sleeve, as a worn copy found in a shop's bins. One request, one image.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, paint } from './_gemini';

const COPY = `The image is a flat, square, straight-on scan of the front of one used 12-inch LP sleeve, and nothing else: the sleeve fills the whole square edge to edge, with no background, no table, no shadow around it, no perspective and no record showing. It is a real, handled copy found at the back of a small record shop: matte uncoated card, slightly faded inks, print grain, slight misregistration, a faint circular ring worn into it by the record inside, softened white edges and corners. The wear is light and beautiful; the design is what you see. It looks like a private pressing by an unknown artist on a tiny label, designed by someone with extraordinary taste: the kind of cover that makes a collector stop flipping. Original artwork, not resembling any existing album. The only lettering is exactly what is quoted here, spelled exactly so, once each. No barcode, no logos, no price sticker, no other words or numbers.`;

const COVERS = {
  ocean: `A folk and soul record from about 1973. A surreal, tender photographic collage: a calm dark teal sea at dusk under a huge pale sky, and rising out of the water, standing alone on the horizon, a small wooden upright piano, half submerged, with a glass bottle floating in front of it catching the last light. Two inks and a third accidental one: deep sea green, faded cyan and a warm coral blush where the sun was. Vast empty space above. At the top, in a loose, elegant, hand-drawn 1970s serif in cream: "Ocean of Memories". Small beneath it, in the same hand: "Patrick Morgan".`,
  noir: `A jazz record from about 1959, from a small European label. Stark, high-contrast black-and-white photography, printed very black: a trumpet lying on its side on a wet night street, close and low, with streetlight on its bell and rain on its brass, and far behind it, small and out of focus, the silhouette of a figure under a lamp in fog. One flat vermilion red shape cuts across the picture at an angle, like a neon sign's light or a slashed blind, overprinted so the photograph shows through it. Very large, tightly set, bold grotesque type in warm off-white, cropped close to the bottom edge, in the manner of the best Swiss and jazz designers: "Noir". Small, set beside it: "Patrick Morgan".`,
  'childs-play': `A strange, joyful electronic record from about 1977, from a tiny label in Eastern Europe or Japan. A cut-paper and gouache picture made as if by a brilliant illustrator remembering being six: a lopsided stack of wooden blocks and simple shapes that is also a creature, or a synthesizer, or a small city, balanced impossibly high, with one round eye, a paper moon beside it and a tiny ladder leaning on it. Mustard, tomato red, cobalt, leaf green and black on warm unbleached paper; visible scissor edges, brush drag and overlapping torn tissue. Generous empty paper around it. The title in wobbly hand-cut paper letters, each a different colour, along the bottom: "Child’s Play". Small, in one neat typewritten line: "Patrick Morgan".`,
};

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['hosted-media/covers'],
  published: false,
  input(body: unknown) {
    const { record } = (body ?? {}) as Record<string, unknown>;
    if (typeof record !== 'string' || !(record in COVERS)) throw new FunctionError(`Say which record: ${Object.keys(COVERS).join(', ')}.`);
    return { record: record as keyof typeof COVERS };
  },
  async run({ input: { record }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const image = await paint(secrets.GEMINI_API_KEY, [{ text: `${COPY}\n\nThe record: ${COVERS[record]}` }], '1:1');
    const file = `hosted-media/covers/${record}.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, Uint8Array.from(atob(image.data), c => c.charCodeAt(0)));
    return { file };
  },
});
