// Keeps a generated house: its details in _houses/, and its pictures in hosted-media/houses/. In a local studio those are
// files, in Git and in Media, and _data/savedHouses.ts puts them on the street. On the live site they're kept online, and
// _data/guestHouses.ts does.
import { defineFunction, FunctionError } from '@module/functions';
import type { SavedHouse } from '../_data/savedHouses';

const JPEG = 'data:image/jpeg;base64,';

// A plain loop: online, there's little time to work in, and a picture is a million characters.
const bytesOf = (base64: string) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let at = 0; at < binary.length; at++) bytes[at] = binary.charCodeAt(at);
  return bytes;
};
const jpeg = (value: unknown, what: string) => {
  if (typeof value !== 'string' || !value.startsWith(JPEG)) throw new FunctionError(`Send the ${what} as a JPEG.`);
  return bytesOf(value.slice(JPEG.length));
};
const webp = (value: unknown) => {
  const start = 'data:image/webp;base64,';
  return typeof value === 'string' && value.startsWith(start)
    ? bytesOf(value.slice(start.length))
    : null;
};
const text = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');

export default defineFunction({
  secrets: [],
  saves: ['_houses', 'hosted-media/houses'],
  // Twice for each house: as it's built, and again once its windows light.
  published: { perPass: 2, shares: ['_houses', 'hosted-media/houses'] },
  input(body: unknown) {
    const fields = (body ?? {}) as Record<string, unknown>;
    const id = text(fields.id, 32);
    if (!/^house-\d{13}$/.test(id)) throw new FunctionError('That house has no valid ID.');
    const title = text(fields.title, 120);
    if (!title) throw new FunctionError('That house has no title.');
    const palette = (Array.isArray(fields.palette) ? fields.palette : []).slice(0, 4).map(swatch => ({
      name: text(swatch?.name, 60),
      mineral: text(swatch?.mineral, 80),
      hex: text(swatch?.hex, 9),
    }));
    const { roof, ground } = (fields.level ?? {}) as Record<string, unknown>;
    if (typeof roof !== 'number' || typeof ground !== 'number' || !(roof >= 0 && roof < 200 && ground > 1000 && ground <= 1280)) {
      throw new FunctionError('That house has no roof or pavement line.');
    }
    const layout = (fields.layout ?? {}) as Record<string, unknown>;
    const oneOf = <T extends string>(value: unknown, options: readonly T[]) => {
      if (!options.includes(value as T)) throw new FunctionError('That house doesn’t say how it’s laid out.');
      return value as T;
    };
    const house: SavedHouse = {
      id,
      title,
      curatorNote: text(fields.curatorNote, 1200),
      inspiredBy: text(fields.inspiredBy, 120),
      creatorName: text(fields.creatorName, 32),
      palette,
      reliefMode: fields.reliefMode === 'aresta' ? 'aresta' : 'majolica',
      level: { roof, ground },
      layout: {
        across: Math.min(9, Math.max(1, Math.round(Number(layout.across)) || 1)),
        width: oneOf(layout.width, ['narrow', 'regular', 'wide']),
        door: oneOf(layout.door, ['left', 'center', 'right']),
        balconies: oneOf(layout.balconies, ['each', 'shared', 'some']),
      },
    };
    return { ...house, photo: fields.photo as string, tile: fields.tile as string, windows: fields.windows };
  },
  async run({ input: { photo, tile, windows, ...house }, save }) {
    const pictures = { photo: jpeg(photo, 'house'), tile: jpeg(tile, 'tile') };
    await save(`hosted-media/houses/${house.id}.jpg`, pictures.photo);
    await save(`hosted-media/houses/${house.id}-tile.jpg`, pictures.tile);
    const lit = webp(windows);
    if (lit) await save(`hosted-media/houses/${house.id}-windows.webp`, lit);
    // Said here because nothing can look in the folder online.
    const details = { ...house, ...(lit && { hasWindows: true }) };
    // Last, so a house is listed only once its pictures are there.
    await save(`_houses/${house.id}.json`, `${JSON.stringify(details, null, 2)}\n`);
    return { id: house.id };
  },
});
