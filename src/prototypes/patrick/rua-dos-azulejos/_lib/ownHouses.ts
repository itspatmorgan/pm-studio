// The houses you've added to your own street. Each is kept in this browser as the end of its link (_data/houseLink.ts)
// and tiled again when the street opens, so nothing is sent anywhere.
import { callFunction, FunctionError } from '@module/functions';
import type send from '../_functions/send-house';
import { decodeHouse, encodeHouse, type SharedHouse } from '../_data/houseLink';
import meta from '../meta.json';
import streetEmpty from '../hosted-media/pictures/street-empty.jpg';
import streetEmptyWindows from '../hosted-media/pictures/street-empty-windows.webp';
import { loadImage, tiledLayer } from './tiledHouse';

const KEY = 'rua-dos-azulejos:houses';

export interface OwnHouse extends SharedHouse {
  id: string;
  /** Sent to the street (_functions/send-house.ts), to be built with Nano Banana. */
  sent?: boolean;
}

/** Newest first. */
export function ownHouses(): OwnHouse[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(kept)) return [];
    return kept.flatMap(each => {
      const house = typeof each?.id === 'string' && typeof each.house === 'string' ? decodeHouse(each.house) : null;
      return house ? [{ id: each.id as string, ...house, sent: each.sent === true }] : [];
    });
  } catch {
    return [];
  }
}

/** Where the browser won't keep anything, they last as long as the page. */
export function keepOwnHouses(houses: OwnHouse[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(houses.map(house => ({ id: house.id, house: encodeHouse(house), sent: house.sent === true }))));
  } catch {}
}

/** The empty house's photo without the sliver of its neighbors on each side, which is `crop` of its width. */
function cropped(photo: HTMLImageElement, crop: number, over?: CanvasImageSource) {
  const canvas = document.createElement('canvas');
  const { naturalWidth: width, naturalHeight: height } = photo;
  canvas.width = Math.round(width * (1 - crop * 2));
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  for (const layer of over ? [photo, over] : [photo]) ctx.drawImage(layer, -width * crop, 0, width, height);
  return canvas;
}

const urlOf = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<string>((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('The house couldn’t be drawn.'))), type, 0.92),
  );

/** The empty house tiled with a design, as pictures like any other house's. */
export async function tileOwnHouse({ choice }: SharedHouse, crop: number) {
  const [photo, lit, { layer, tile }] = await Promise.all([loadImage(streetEmpty), loadImage(streetEmptyWindows), tiledLayer(choice)]);
  const [photoUrl, windowsUrl, tileUrl] = await Promise.all([
    urlOf(cropped(photo, crop, layer), 'image/jpeg'),
    urlOf(cropped(lit, crop), 'image/webp'),
    urlOf(tile, 'image/png'),
  ]);
  return { photoUrl, windowsUrl, tileUrl };
}

/** Sends a design to the street, for Patrick to build with Nano Banana. Words go too, since a link can't hold them. */
export async function sendToStreet({ choice, name }: SharedHouse) {
  const words = choice.subject === 'own' && !choice.drawing ? choice.words.trim() : '';
  await callFunction<typeof send>(meta, 'send-house', { house: encodeHouse({ choice, name }), words, name: name.trim() });
}

/** Only a day's limit is worth telling apart: trying again in a moment wouldn't help. */
export const whyNotSent = (error: unknown) =>
  error instanceof FunctionError && error.status === 429
    ? 'The street can’t take any more today. Try again tomorrow.'
    : 'It couldn’t be sent. Try again in a moment.';
