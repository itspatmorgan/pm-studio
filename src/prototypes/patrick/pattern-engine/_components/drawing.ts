import { DEFAULT_SETTINGS, patternById, type RenderMode, type SettingKey, type Settings } from '@/systems/paper/components/pattern-engine';
import type { Sheet } from '@/systems/paper/components/ink';
import { firstShape } from '@/systems/paper/components/workbench';

/** All sixteen, with each beside the ones it's most like. */
export const ORDER = ['contours', 'ripples', 'field', 'planet', 'reaction-diffusion', 'cells', 'cracks', 'subdivision', 'attractor', 'attractor-3d', 'harmonograph', 'sphere', 'streamlines', 'ridgelines', 'truchet', 'iso-cells'];

export type Drawing = {
  pattern: string;
  seed: number;
  settings: Partial<Settings>;
  mode: RenderMode;
  /** Null takes the mode the page is in. */
  sheet: Sheet['id'] | null;
  shape: number;
  plays: boolean;
  /** Nine from the same pattern, to pick from. */
  nine: boolean;
  /** The words set beside it as a cover. Null for none. */
  title: string | null;
};

/** An essay's link carries its pattern, seed and changed settings. What's left out takes its default. */
export function fromSearch(search: URLSearchParams): Drawing {
  const seed = Number(search.get('seed'));
  const settings: Partial<Settings> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    const value = Number(search.get(key));
    if (search.has(key) && Number.isFinite(value)) settings[key] = value;
  }
  const theme = search.get('theme');
  return {
    pattern: patternById(search.get('pattern') ?? '') ? search.get('pattern')! : 'harmonograph',
    seed: Number.isInteger(seed) && seed > 0 ? seed : 164,
    settings,
    mode: search.get('render') === 'ascii' ? 'ascii' : 'standard',
    sheet: theme === 'light' ? 'paper' : theme === 'dark' ? 'night' : null,
    shape: firstShape(),
    plays: search.get('motion') !== '0',
    nine: false,
    title: null,
  };
}

// A title never sits on the drawing. A single figure, such as an attractor, moves over and leaves it the side. One that fills the sheet
// keeps its width and leaves it a band. On a sheet that isn't wide, it's always the band.

const ALONE = ['planet', 'reaction-diffusion', 'cracks', 'subdivision', 'attractor', 'attractor-3d', 'harmonograph', 'sphere', 'iso-cells'];
export type Box = { x: number; y: number; w: number; h: number };
/** Where the drawing and the words go, as parts of the sheet. */
export function cover(pattern: string, shape: number): { art: Box; words: Box } {
  return shape > 1.2 && ALONE.includes(pattern)
    ? { art: { x: 0.38, y: 0, w: 0.62, h: 1 }, words: { x: 0, y: 0, w: 0.38, h: 1 } }
    : { art: { x: 0, y: 0, w: 1, h: 0.68 }, words: { x: 0, y: 0.68, w: 1, h: 0.32 } };
}

const FACE = "'Newsreader', Georgia, serif";

function lines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = out.at(-1);
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= width) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out;
}

/** Sets the title in its part of the sheet, as large as it goes. The sheet on screen and the saved picture both come from here. */
export function setTitle(ctx: CanvasRenderingContext2D, title: string, { words }: { words: Box }, sheet: Sheet, w: number, h: number) {
  const box = { x: words.x * w, y: words.y * h, w: words.w * w, h: words.h * h };
  ctx.fillStyle = sheet.bg;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = sheet.line;
  if (words.x + words.w < 1) ctx.fillRect(box.x + box.w, 0, Math.max(1, h / 630), h);
  else ctx.fillRect(0, box.y, w, Math.max(1, h / 630));
  ctx.globalAlpha = 1;
  const pad = h * 0.07;
  const [wide, tall] = [box.w - pad * 2, box.h - pad * 1.6];
  let size = h * 0.105;
  let set: string[] = [];
  do {
    size *= 0.95;
    ctx.font = `400 ${size}px ${FACE}`;
    ctx.letterSpacing = `${-0.02 * size}px`;
    set = lines(ctx, title, wide);
  } while (size > h * 0.02 && (set.length * size * 1.08 > tall || set.some(l => ctx.measureText(l).width > wide)));
  // As narrow as it can be in the same number of lines, so they come out even.
  let [lo, hi] = [wide / 2, wide];
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (lines(ctx, title, mid).length > set.length) lo = mid;
    else hi = mid;
  }
  set = lines(ctx, title, hi);
  ctx.fillStyle = sheet.words;
  ctx.textBaseline = 'alphabetic';
  const foot = box.y + box.h - pad;
  set.forEach((line, i) => ctx.fillText(line, box.x + pad, foot - (set.length - 1 - i) * size * 1.08));
  ctx.letterSpacing = '0px';
}
