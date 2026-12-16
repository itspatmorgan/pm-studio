// Builds a house with the models, one step at a time, for the street's live build and the maker's queue. It works only in
// a local studio, where functions answer.
import { callFunction } from '@module/functions';
import type { PigmentSwatch } from '../_data/azulejos';
import { drawingCanvas } from '../_data/drawing';
import { ERAS } from '../_data/eras';
import { type HouseChoice, subjectOf } from '../_data/houseChoice';
import { EMPTY_LAYOUT, type Layout, planBetween } from '../_data/layouts';
import type house from '../_functions/house';
import type night from '../_functions/night';
import type saveHouse from '../_functions/save-house';
import type tile from '../_functions/tile';
import meta from '../meta.json';
import { elevationGuide } from './elevation';
import { type Level, leveledEdge, measureLevel } from './level';
import { litWindows } from './litWindows';
import { loadImage } from './tiledHouse';

/** What a house costs at Google's published prices, rounded up: three pictures, and a little writing. */
export const CENTS_A_HOUSE = 14;
export const TILE_SIZE = 512;

export type ReliefMode = 'majolica' | 'aresta';

export interface PaintedTile {
  title: string;
  curatorNote: string;
  inspiredBy: string;
  palette: PigmentSwatch[];
  reliefMode: ReliefMode;
  canvas: HTMLCanvasElement;
}

export interface BuiltHouse {
  /** house-<when it was made, in milliseconds>. */
  id: string;
  title: string;
  curatorNote: string;
  inspiredBy: string;
  palette: PigmentSwatch[];
  reliefMode: ReliefMode;
  level: Level;
  layout: Layout;
  photoUrl: string;
  tileUrl: string;
  /** Its lit windows on their own, for after dark. A house can do without: its windows stay dark. */
  windowsUrl?: string;
}

const reliefOf = (choice: HouseChoice): ReliefMode =>
  choice.styleIds.some(id => (ERAS.find(era => era.id === id)?.reliefStrength ?? 0) > 0.4) ? 'aresta' : 'majolica';

/** A tile's picture, cropped square at the size the 3D tile is painted from. */
export async function loadTileCanvas(url: string) {
  const image = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE;
  canvas.height = TILE_SIZE;
  const side = Math.min(image.width, image.height);
  canvas
    .getContext('2d')
    ?.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, TILE_SIZE, TILE_SIZE);
  return canvas;
}

// A picture as a JPEG, which for a photo is a fraction of the size the model sends.
async function toJpeg(url: string, quality: number) {
  const image = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Nano Banana paints the tile, and Gemini names it. */
export async function paintTile(choice: HouseChoice): Promise<PaintedTile> {
  const subject = subjectOf(choice);
  const [primaryEraId, fusionEraId = null] = choice.styleIds;
  const reliefMode = reliefOf(choice);
  const painted = await callFunction<typeof tile>(meta, 'tile', {
    prompt: subject.prompt,
    primaryEraId,
    fusionEraId,
    reliefMode,
    colors: choice.colors,
    sketchDataUrl: subject.drawing && drawingCanvas(subject.drawing, TILE_SIZE).toDataURL('image/png'),
  });
  return {
    title: painted.title,
    curatorNote: painted.curatorNote,
    inspiredBy: choice.styleIds.map(id => ERAS.find(era => era.id === id)!.name).join(' × '),
    palette: painted.palette,
    reliefMode,
    canvas: await loadTileCanvas(painted.imageDataUrl),
  };
}

/**
 * Nano Banana photographs a house wearing the tile. It's matched to the near edge of the house it will stand beside, and
 * laid out differently from that one and from the blank house on its other side.
 */
export async function photographHouse(
  tile: PaintedTile,
  beside: { photoUrl: string; level: Level; layout: Layout } | undefined,
): Promise<BuiltHouse> {
  const { id: planId, across, width, door, balconies } = planBetween([EMPTY_LAYOUT, ...(beside ? [beside.layout] : [])]);
  const neighborEdgeDataUrl = beside
    ? await loadImage(beside.photoUrl).then(
        photo => leveledEdge(photo, beside.level, 0.22).toDataURL('image/jpeg', 0.8),
        () => null,
      )
    : null;
  const { streetDataUrl } = await callFunction<typeof house>(meta, 'house', {
    tileDataUrl: tile.canvas.toDataURL('image/png'),
    planId,
    elevationDataUrl: elevationGuide(width).toDataURL('image/png'),
    neighborEdgeDataUrl,
    title: tile.title,
  });
  const photoUrl = await toJpeg(streetDataUrl, 0.88);
  return {
    id: `house-${Date.now()}`,
    title: tile.title,
    curatorNote: tile.curatorNote,
    inspiredBy: tile.inspiredBy,
    palette: tile.palette,
    reliefMode: tile.reliefMode,
    level: measureLevel(await loadImage(photoUrl)),
    layout: { across, width, door, balconies },
    photoUrl,
    tileUrl: tile.canvas.toDataURL('image/jpeg', 0.9),
  };
}

/** Nano Banana photographs the house again at night, for its lit windows. */
export async function lightHouse(house: BuiltHouse): Promise<BuiltHouse> {
  const { nightDataUrl } = await callFunction<typeof night>(meta, 'night', { photoDataUrl: house.photoUrl });
  const [day, dark] = await Promise.all([loadImage(house.photoUrl), loadImage(nightDataUrl)]);
  return { ...house, windowsUrl: litWindows(day, dark).toDataURL('image/webp', 0.8) };
}

/** Puts a house in the prototype's files, so it's on the street for good once that's published. */
export const keepHouse = ({ photoUrl, tileUrl, windowsUrl, ...house }: BuiltHouse, creatorName: string) =>
  callFunction<typeof saveHouse>(meta, 'save-house', { ...house, creatorName, photo: photoUrl, tile: tileUrl, windows: windowsUrl });
