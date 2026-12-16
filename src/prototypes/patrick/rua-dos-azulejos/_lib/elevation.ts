// The street's floors, drawn as a plain elevation for the model to build a new house to.
import type { Layout } from '../_data/layouts';

/** How far down from the roof to the pavement each floor ends, as on every house on the street. */
const FLOORS = [0.39, 0.69];
/** Where the model is asked to put the roof and the pavement, down a photo 1280 tall. */
const ROOF = 57;
const GROUND = 1203;

/** Sky, roof, three blank floors between stone bands, and pavement. No windows or door, so it doesn't suggest any. */
export function elevationGuide(width: Layout['width']): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = { narrow: 720, regular: 960, wide: 1280 }[width];
  canvas.height = 1280;
  const ctx = canvas.getContext('2d')!;
  const band = (top: number, height: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, top, canvas.width, height);
  };
  band(0, canvas.height, '#b9cfe2');
  band(ROOF, canvas.height, '#f2efe9');
  band(ROOF, 24, '#a8583a');
  for (const share of FLOORS) band(ROOF + share * (GROUND - ROOF) - 8, 16, '#6d6a64');
  band(GROUND, canvas.height, '#8d8981');
  return canvas;
}
