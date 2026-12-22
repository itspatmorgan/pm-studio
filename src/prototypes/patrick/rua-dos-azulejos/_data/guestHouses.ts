// Houses built with an invite on the live site. They're kept online, not in these files, so the street asks for them as it
// opens (_functions/save-house.ts keeps them).
import { sharedFiles, sharedFileUrl } from '@module/functions';
import meta from '../meta.json';
import type { SavedHouse } from './savedHouses';

/** What a house is kept as, in _houses/ and hosted-media/houses/. */
export const filesOf = (id: string) => ({
  details: `_houses/${id}.json`,
  photo: `hosted-media/houses/${id}.jpg`,
  tile: `hosted-media/houses/${id}-tile.jpg`,
  windows: `hosted-media/houses/${id}-windows.webp`,
});

type GuestHouse = SavedHouse & { hasWindows?: boolean };

export async function guestHouses() {
  const files = await sharedFiles(meta, '_houses');
  return files.flatMap(({ content }) => {
    try {
      const { hasWindows, ...house } = JSON.parse(content) as GuestHouse;
      const { photo, tile, windows } = filesOf(house.id);
      const url = (file: string) => sharedFileUrl(meta, file);
      return [{ ...house, photoUrl: url(photo), tileUrl: url(tile), windowsUrl: hasWindows ? url(windows) : undefined }];
    } catch {
      return [];
    }
  });
}
