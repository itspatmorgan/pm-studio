// Apart from the pictures themselves, so the server can read it too.

/** The traditions that painted pictures of things. The rest are pattern: stars, flowers, facets or flat shapes. */
const PAINTED = ['azul-e-branco', 'viuva-lamego-intendente'];

/** Whether a house in these traditions has a picture on its tiles. In a blend, one tradition that painted them is enough. */
export const paintsPictures = (styleIds: string[]) => styleIds.some(id => PAINTED.includes(id));
