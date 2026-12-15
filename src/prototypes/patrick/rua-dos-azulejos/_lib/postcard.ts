// Draws a house's postcard: 4 × 6 inches, its picture set into the card, its story below, and its own tile as the
// stamp, canceled with the day it's sent.
import drainpipe1 from '../hosted-media/pictures/drainpipe-1.webp';
import drainpipe2 from '../hosted-media/pictures/drainpipe-2.webp';
import lantern from '../hosted-media/pictures/lantern.webp';
import { type Level, drawLeveled } from './level';
import { ROOF_BAND, skyMask } from './roofline';
import { loadImage } from './tiledHouse';

const CARD = { width: 1200, height: 1800 };
const EDGE = 60;
const PHOTO = { width: CARD.width - EDGE * 2, height: 1400 };
/** Every house is drawn at this size, so each card shows the same: roof to pavement, at the same scale. The card ends
    just above where the shortest photo does. */
const SIZE = 1.14;
/** Golden hour, as in StreetApp.module.css. The open scenes' pictures already have it. */
const GOLDEN = { sky: '#8fb0cf', tint: '#ffe9c8' };
const INK = '#23407c';
const GRAY = '#5d6470';
const SERIF = 'Georgia, "Iowan Old Style", serif';
const SANS = '"Google Sans Variable", sans-serif';

/** A photo as it stands on the street, and anything laid over it. `crop` is how much of each side isn't the house. */
export interface Standing {
  layers: CanvasImageSource[];
  /** The photo's width over its height. */
  shape: number;
  level: Level;
  crop?: number;
}

export interface PostcardStory {
  /** The house, between its neighbors. An open scene stands alone, and fills the picture. */
  house: Standing;
  before?: Standing;
  after?: Standing;
  title: string;
  /** When it's from, or what it is. */
  line: string;
  about: string;
  tile: CanvasImageSource;
}

export const standing = (photo: HTMLImageElement, level: Level): Standing => ({
  layers: [photo],
  shape: photo.width / photo.height,
  level,
});

/** A house's photo, and any tiles laid over it, in golden hour under the street's own sky. */
export function goldenHouse(photo: HTMLImageElement, level: Level, { tiles, crop }: { tiles?: CanvasImageSource; crop?: number } = {}): Standing {
  const { naturalWidth: width, naturalHeight: height } = photo;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(photo, 0, 0);
  if (tiles) ctx.drawImage(tiles, 0, 0, width, height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = GOLDEN.tint;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  const sky = skyMask(photo);
  const paint = sky.getContext('2d')!;
  paint.globalCompositeOperation = 'source-in';
  paint.fillStyle = GOLDEN.sky;
  paint.fillRect(0, 0, sky.width, sky.height);
  ctx.drawImage(sky, 0, 0, width, height * ROOF_BAND);
  return { layers: [canvas], shape: width / height, level, crop };
}

/**
 * The drainpipe and lamp where two houses meet, in golden hour, sized and placed as in StreetApp.module.css. Returns
 * what draws one at `x`, at a street's height of `size` × 1280.
 */
async function loadJoint() {
  const [odd, even, lamp] = await Promise.all(
    [drainpipe1, drainpipe2, lantern].map(async url => {
      const photo = await loadImage(url);
      const canvas = document.createElement('canvas');
      canvas.width = photo.width;
      canvas.height = photo.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(photo, 0, 0);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = GOLDEN.tint;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // The color covers the cut-away background too, so cut it again.
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(photo, 0, 0);
      return canvas;
    }),
  );
  return (ctx: CanvasRenderingContext2D, x: number, size: number, isEven = false) => {
    const street = 1280 * size;
    ctx.save();
    ctx.shadowColor = 'rgba(38, 24, 12, 0.5)';
    ctx.shadowBlur = 12 * size;
    ctx.shadowOffsetY = 5 * size;
    for (const [image, top, height] of [[isEven ? even! : odd!, 0.021, 0.91], [lamp!, 0.57, 0.14]] as const) {
      const width = (height * street * image.width) / image.height;
      ctx.drawImage(image, x - width / 2, top * street, width, height * street);
    }
    ctx.restore();
  };
}

/** The card, as a JPEG's address. */
export async function drawPostcard(story: PostcardStory): Promise<string> {
  const [drawJoint] = await Promise.all([
    loadJoint(),
    document.fonts.load(`400 32px ${SANS}`),
    document.fonts.load(`500 32px ${SANS}`),
  ]);
  const card = document.createElement('canvas');
  card.width = CARD.width;
  card.height = CARD.height;
  const ctx = card.getContext('2d')!;
  ctx.fillStyle = '#fbf8f1';
  ctx.fillRect(0, 0, CARD.width, CARD.height);
  ctx.drawImage(picture(story, drawJoint), EDGE, EDGE);

  const top = EDGE + PHOTO.height;
  ctx.fillStyle = INK;
  let size = 66;
  do ctx.font = `400 ${size--}px ${SERIF}`;
  while (ctx.measureText(story.title).width > 770 && size > 36);
  ctx.fillText(story.title, EDGE, top + 92);
  ctx.fillStyle = INK;
  ctx.font = `500 29px ${SANS}`;
  ctx.fillText(story.line, EDGE, top + 144, 740);
  ctx.fillStyle = GRAY;
  ctx.font = `400 29px ${SANS}`;
  wrap(ctx, story.about, 740).slice(0, 3).forEach((words, i) => ctx.fillText(words, EDGE, top + 194 + i * 40));

  ctx.save();
  ctx.translate(1002, top + 78);
  ctx.rotate(0.045);
  ctx.shadowColor = 'rgba(40, 28, 16, 0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(stamp(story.tile), -140, -160);
  ctx.restore();
  cancel(ctx, 902, top + 176);
  return card.toDataURL('image/jpeg', 0.92);
}

/** The whole street in one long picture, as a JPEG's address. */
export async function drawPanorama(street: Standing[]): Promise<string> {
  const drawJoint = await loadJoint();
  const size = 0.28;
  const widths = street.map(one => drawLeveled(null, one, 0, size));
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(widths.reduce((sum, width) => sum + width, 0));
  canvas.height = Math.round(1228 * size);
  const ctx = canvas.getContext('2d')!;
  let left = 0;
  street.forEach((one, i) => {
    drawLeveled(ctx, one, left, size);
    left += widths[i]!;
  });
  // After the photos, which would cover half of each.
  left = 0;
  widths.forEach((width, i) => {
    if (i) drawJoint(ctx, left, size, i % 2 === 0);
    left += width;
  });
  return canvas.toDataURL('image/jpeg', 0.9);
}

function picture({ house, before, after }: PostcardStory, drawJoint: Awaited<ReturnType<typeof loadJoint>>) {
  const canvas = document.createElement('canvas');
  canvas.width = PHOTO.width;
  canvas.height = PHOTO.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#3b3835';
  ctx.fillRect(0, 0, PHOTO.width, PHOTO.height);
  const natural = drawLeveled(null, house, 0, 1);
  const alone = !before && !after;
  const size = alone ? Math.max(SIZE, PHOTO.width / natural) : SIZE;
  const width = natural * size;
  const left = (PHOTO.width - width) / 2;
  if (before) drawLeveled(ctx, before, left - drawLeveled(null, before, 0, size), size);
  if (after) drawLeveled(ctx, after, left + width, size);
  drawLeveled(ctx, house, left, size);
  if (!alone) for (const x of [left, left + width]) drawJoint(ctx, x, size, x > left);
  return canvas;
}

function stamp(tile: CanvasImageSource) {
  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, 280, 320);
  ctx.drawImage(tile, 26, 26, 228, 228);
  ctx.fillStyle = INK;
  ctx.font = `500 23px ${SANS}`;
  ctx.letterSpacing = '5px';
  ctx.textAlign = 'center';
  ctx.fillText('LISBOA', 142, 288);
  ctx.globalCompositeOperation = 'destination-out';
  const hole = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fill();
  };
  for (let x = 0; x <= 280; x += 20) for (const y of [0, 320]) hole(x, y);
  for (let y = 0; y <= 320; y += 20) for (const x of [0, 280]) hole(x, y);
  return canvas;
}

/** A postmark, with today's date as a Lisbon post office would write it. */
function cancel(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const today = new Date();
  const month = today.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', '').toUpperCase();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = ctx.fillStyle = '#2c2f3a';
  ctx.lineWidth = 3;
  for (const radius of [80, 52]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 3.5;
  for (const row of [-2, -1, 0, 1, 2]) {
    ctx.beginPath();
    for (let along = 86; along <= 262; along += 4) ctx.lineTo(along, row * 20 + Math.sin(along / 14) * 5);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `500 25px ${SANS}`;
  ctx.fillText(`${today.getDate()} ${month}`, 0, -12);
  ctx.fillText(String(today.getFullYear()), 0, 16);
  ctx.font = `500 15px ${SANS}`;
  const words = 'RUA DOS AZULEJOS · ';
  for (const [i, letter] of [...words].entries()) {
    ctx.save();
    ctx.rotate((i / words.length) * Math.PI * 2 - 2.35);
    ctx.fillText(letter, 0, -66);
    ctx.restore();
  }
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (ctx.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

/** A picture of a tile, square, whatever shape it came in. */
export async function tilePicture(url: string) {
  const image = await loadImage(url);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 456;
  canvas
    .getContext('2d')!
    .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 456, 456);
  return canvas;
}
