import type { Level } from '../_lib/level';
import type { PigmentSwatch } from './azulejos';
import type { Layout } from './layouts';

/** A generated house's details, as _functions/save-house.ts keeps them in _houses/<id>.json. */
export type SavedHouse = {
  /** house-<when it was made, in milliseconds>, so names sort oldest first. */
  id: string;
  title: string;
  curatorNote: string;
  inspiredBy: string;
  creatorName: string;
  /** Where its credit links, added by hand. */
  creatorUrl?: string;
  palette: PigmentSwatch[];
  reliefMode: 'majolica' | 'aresta';
  /** Where its photo has the roof and pavement, so it lines up with the street. */
  level: Level;
  /** How it's laid out, so the next house beside it can differ. */
  layout: Layout;
};

const details = import.meta.glob<SavedHouse>('../_houses/*.json', { eager: true, import: 'default' });
const pictures = import.meta.glob<string>('../hosted-media/houses/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});
const windows = import.meta.glob<string>('../hosted-media/houses/*-windows.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** The saved houses, oldest first, each with its pictures' addresses. One whose pictures aren't here is left out. */
export const SAVED_HOUSES = Object.values(details)
  .sort((a, b) => a.id.localeCompare(b.id))
  .flatMap(house => {
    const photoUrl = pictures[`../hosted-media/houses/${house.id}.jpg`];
    const tileUrl = pictures[`../hosted-media/houses/${house.id}-tile.jpg`];
    const windowsUrl = windows[`../hosted-media/houses/${house.id}-windows.webp`];
    return photoUrl && tileUrl ? [{ ...house, photoUrl, tileUrl, windowsUrl }] : [];
  });
