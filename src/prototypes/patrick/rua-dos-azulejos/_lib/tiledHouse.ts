// Tiles the empty house in the browser, from a design, with no model. street-empty-wall.webp is made from
// street-empty.jpg: its alpha is the wall, without the windows, stone and ironwork in front, and its color is the
// light on the plaster. So the tiles sit behind everything in the photo and keep its shadows.
import { drawingCanvas } from '../_data/drawing';
import { ERAS } from '../_data/eras';
import { type HouseChoice, motifOf, wearerOf } from '../_data/houseChoice';
import { paintsPictures } from '../_data/painted';
import { inColors } from '../_data/patterns';
import { SEED_TILES } from '../_data/tiles';
import wallUrl from '../hosted-media/pictures/street-empty-wall.webp';

const SIZE = 256;
const PAPER: RGB = [238, 238, 232];

type RGB = [number, number, number];

// The photo's size, the wall's place in it, and how many tiles cross it.
const PHOTO = { width: 806, height: 1280 };
const WALL = { x: 25, y: 160, width: 769, height: 980 };
const ACROSS = 20;
const CELL = 58;
const SCALE = (CELL * ACROSS) / WALL.width;
const DOWN = Math.ceil((WALL.height * SCALE) / CELL);

const HOUSE_SIZE = { width: Math.round(PHOTO.width * SCALE), height: Math.round(PHOTO.height * SCALE) };
/**
 * Where the tiles stop at each side, in the photo. The house itself runs from 26 to 780 (the rest is its neighbors), and
 * a strip of stone is left bare inside each edge, as the street's other houses have their corner stones. Without it, two
 * of these side by side read as one long tiled wall with a pipe down it.
 */
const STONE = { left: 66, right: 740 };
/** How far the pillars' shade falls across the tiles beside them, in the photo. */
const SHADE = 14;

const images = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(url: string) {
  let image = images.get(url);
  if (!image) {
    image = (async () => {
      const one = new Image();
      one.src = url;
      await one.decode();
      return one;
    })();
    images.set(url, image);
    image.catch(() => images.delete(url));
  }
  return image;
}

const rgb = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)) as RGB;
const light = ([r, g, b]: RGB) => 0.3 * r + 0.59 * g + 0.11 * b;
const pale = (hex: string) => `#${rgb(hex).map((c, i) => Math.round(c + (PAPER[i]! - c) * 0.55).toString(16).padStart(2, '0')).join('')}`;

function canvasOf(image: CanvasImageSource, side: number, left = 0, top = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  canvas.getContext('2d', { willReadFrequently: true })!.drawImage(image, left, top, side, side, 0, 0, SIZE, SIZE);
  return canvas;
}

/** Paints a tile again in other glazes. `from` are the glazes it has: each pixel takes the color standing in for its
 *  nearest, as strong as it was. */
function reglaze(tile: HTMLCanvasElement, from: string[], to: string[]) {
  const ctx = tile.getContext('2d')!;
  const pixels = ctx.getImageData(0, 0, SIZE, SIZE);
  const { data } = pixels;
  const old = from.map(rgb);
  const fresh = to.map(rgb);
  const paperLight = light(PAPER);
  for (let i = 0; i < data.length; i += 4) {
    const here: RGB = [data[i]!, data[i + 1]!, data[i + 2]!];
    const gray = light(here);
    // Hue decides which glaze this is; how far it is from white decides how much of it there is.
    let nearest = 0;
    let least = Infinity;
    for (const [k, glaze] of old.entries()) {
      const tint = light(glaze);
      const apart = Math.hypot(...here.map((c, at) => c - gray - (glaze[at]! - tint))) + Math.abs(gray - tint) * 0.25;
      if (apart < least) [least, nearest] = [apart, k];
    }
    const glaze = fresh[nearest % fresh.length]!;
    const colorful = Math.max(...here) - Math.min(...here);
    const ink = Math.min(1.15, Math.max((paperLight - gray) / (paperLight - light(old[nearest]!)), colorful / 130));
    const amount = Math.max(0, ink - 0.06);
    for (let c = 0; c < 3; c++) data[i + c] = PAPER[c]! + (glaze[c]! - PAPER[c]!) * amount;
  }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

const strongColors = (styleId: string) => {
  const hexes = ERAS.find(era => era.id === styleId)!.palette.map(swatch => swatch.hex);
  const strong = hexes.filter(hex => light(rgb(hex)) < 170);
  return strong.length ? strong : hexes;
};

const inPairs = (colors: string[]) =>
  colors.length < 3 ? [colors] : [colors.slice(0, 2), colors.length === 3 ? [colors[2]!, colors[0]!] : colors.slice(2)];

/** One tradition's own tile, in these colors if there are any. */
async function traditional(id: string, colors: string[]) {
  const picture = await loadImage(SEED_TILES[id]!);
  const side = Math.min(picture.width, picture.height);
  const tile = canvasOf(picture, side, (picture.width - side) / 2, (picture.height - side) / 2);
  return colors.length ? reglaze(tile, strongColors(id), colors) : tile;
}

/** The picture, pattern or drawing as `id` would paint it: more than one when its colors take turns. */
async function subjectTiles(choice: HouseChoice, id: string): Promise<HTMLCanvasElement[]> {
  const { colors } = choice;
  const motif = motifOf(choice);
  const own = strongColors(id).slice(0, 2);
  if (choice.subject === 'own' && choice.drawing) {
    return (colors.length ? colors : own.slice(0, 1)).map(hex => drawingCanvas(choice.drawing!, SIZE, hex, '#eeeee8'));
  }
  if (!motif) return [await traditional(id, colors)];
  if (paintsPictures([id])) {
    const picture = await loadImage(motif.image);
    const side = Math.min(picture.width, picture.height);
    if (id === 'azul-e-branco' && !colors.length) return [canvasOf(picture, side)];
    return (colors.length ? colors : own.slice(0, 1)).map(hex => reglaze(canvasOf(picture, side), ['#2f55a0'], [hex]));
  }
  return Promise.all(
    inPairs(colors.length ? colors : own).map(async ([ink, wash]) =>
      canvasOf(await loadImage(inColors(motif.image, ink!, wash ?? pale(ink!))), 100),
    ),
  );
}

/** The tiles a design uses, which take turns across the wall: in a blend, one tradition's and then the other's. */
export async function tilesOf(choice: HouseChoice): Promise<HTMLCanvasElement[]> {
  const { styleIds, colors } = choice;
  const wearer = wearerOf(choice);
  const each = await Promise.all(styleIds.map(id => (id === wearer ? subjectTiles(choice, id) : traditional(id, colors).then(tile => [tile]))));
  if (each.length === 1) return each[0]!;
  const [a, b] = each as [HTMLCanvasElement[], HTMLCanvasElement[]];
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i % a.length]!, b[i % b.length]!]).flat();
}

// Every tile comes out of the kiln a little different. The same one each time, so a house doesn't flicker.
const firing = (x: number, y: number) => {
  const wave = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return (wave - Math.floor(wave)) * 0.09;
};

export class TiledWall {
  private wall = document.createElement('canvas');
  private frame = 0;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    for (const one of [canvas, this.wall]) {
      one.width = HOUSE_SIZE.width;
      one.height = HOUSE_SIZE.height;
    }
  }

  /** Lays these tiles over whatever is there, spreading up from the door, or all at once. */
  async lay(tiles: HTMLCanvasElement[], atOnce: boolean) {
    const light = await loadImage(wallUrl);
    cancelAnimationFrame(this.frame);
    const cells = Array.from({ length: ACROSS * DOWN }, (_, i) => ({ x: i % ACROSS, y: Math.floor(i / ACROSS) })).map(
      ({ x, y }) => ({ x, y, at: Math.hypot((x - 5.5) * 1.2, DOWN - 3 - y) * 22 + firing(y, x) * 1100 }),
    );
    cells.sort((a, b) => a.at - b.at);
    let next = 0;
    const started = performance.now();
    const step = () => {
      const elapsed = atOnce ? Infinity : performance.now() - started;
      const from = next;
      while (next < cells.length && cells[next]!.at <= elapsed) this.place(cells[next++]!, tiles);
      if (next > from) this.compose(light);
      if (next < cells.length) this.frame = requestAnimationFrame(step);
    };
    step();
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  private place({ x, y }: { x: number; y: number }, tiles: HTMLCanvasElement[]) {
    const ctx = this.wall.getContext('2d')!;
    const left = Math.round(WALL.x * SCALE) + x * CELL;
    const top = Math.round(WALL.y * SCALE) + y * CELL;
    ctx.fillStyle = '#a89f90';
    ctx.fillRect(left, top, CELL, CELL);
    ctx.drawImage(tiles[(x + y) % tiles.length]!, left + 0.5, top + 0.5, CELL - 1, CELL - 1);
    ctx.fillStyle = `rgba(70, 50, 30, ${firing(x, y)})`;
    ctx.fillRect(left, top, CELL, CELL);
  }

  private compose(light: HTMLImageElement) {
    const { width, height } = HOUSE_SIZE;
    const ctx = this.canvas.getContext('2d')!;
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(this.wall, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(light, 0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(light, 0, 0, width, height);
    // Only where tiles are laid so far: the light would otherwise cover the bare wall.
    ctx.drawImage(this.wall, 0, 0);
    // The corner stones stay bare. Cleared in solid black: the fill left from the last shade would clear only some.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, Math.round(STONE.left * SCALE), height);
    ctx.fillRect(Math.round(STONE.right * SCALE), 0, width, height);
    // The pillars stand proud of the tiles: a shade falls from each onto them, darkest at the joint. Only on the tiles.
    ctx.globalCompositeOperation = 'source-atop';
    const [left, right, shade] = [STONE.left * SCALE, STONE.right * SCALE, SHADE * SCALE];
    for (const [from, to] of [[left, left + shade], [right, right - shade]] as const) {
      const fall = ctx.createLinearGradient(from, 0, to, 0);
      fall.addColorStop(0, 'rgba(45, 32, 20, 0.42)');
      fall.addColorStop(0.25, 'rgba(45, 32, 20, 0.16)');
      fall.addColorStop(1, 'rgba(45, 32, 20, 0)');
      ctx.fillStyle = fall;
      ctx.fillRect(Math.min(from, to), 0, shade, height);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

/** A design's tiles on their own, all laid, to go over the empty house's photo. */
export async function tiledLayer(choice: HouseChoice): Promise<{ layer: HTMLCanvasElement; tile: HTMLCanvasElement }> {
  const tiles = await tilesOf(choice);
  const layer = document.createElement('canvas');
  await new TiledWall(layer).lay(tiles, true);
  // The tile to show on its own is the one with the picture.
  const wearer = wearerOf(choice);
  return { layer, tile: tiles[wearer ? choice.styleIds.indexOf(wearer) : 0]! };
}
