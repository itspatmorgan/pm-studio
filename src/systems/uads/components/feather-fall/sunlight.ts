import { random } from '../dividing-field';

const layer = (size: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
};
/** The portrait is worked out this many units wide. */
const WIDE = 210;
const SMALL = 60;

/** Sun through a window with leaves outside it, on the wall behind him: the panes a little lighter than the photo and the rest a little
 *  darker, to lay over it. It's drawn small and brought up to size, which makes it soft in every browser. */
export function sunlight(him: HTMLImageElement) {
  const [small, middle, full, mask] = [layer(SMALL), layer(SMALL * 2), layer(WIDE), layer(WIDE)];
  // It hardly touches him. He's taken in a little from his edge, or a bright line of wall would show around him.
  mask.ctx.drawImage(him, 0, 0, WIDE, WIDE);
  mask.ctx.globalCompositeOperation = 'destination-in';
  for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [1.5, 1.5], [-1.5, 1.5]]) mask.ctx.drawImage(him, x, y, WIDE, WIDE);
  const rand = random(11);
  const leaves = Array.from({ length: 24 }, () => ({ x: rand(), y: rand(), long: 9 + rand() * 13, turn: rand() * 6, sway: rand() * 6 }));

  return (seconds: number) => {
    const { ctx } = small;
    const shade = 'rgb(140 95 45 / 0.12)';
    ctx.setTransform(SMALL / WIDE, 0, 0, SMALL / WIDE, 0, 0);
    ctx.clearRect(0, 0, WIDE, WIDE);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, WIDE, WIDE);
    ctx.transform(1, 0.24, 0.2, 1, 22 + seconds * 1.6, -26);
    for (let i = 0; i < 6; i++) {
      const pane = [20 + (i % 2) * 62, Math.floor(i / 2) * 56, 55, 49] as const;
      ctx.clearRect(...pane);
      ctx.fillStyle = 'rgb(255 241 208 / 0.4)';
      ctx.fillRect(...pane);
    }
    ctx.fillStyle = shade;
    for (const leaf of leaves) {
      const sway = Math.sin(seconds / 1.7 + leaf.sway) * 3 + Math.sin(seconds / 3.9 + leaf.x * 4) * 4;
      ctx.beginPath();
      ctx.ellipse(78 + leaf.x * 85 + sway, leaf.y * 120 - 6 + sway * 0.3, leaf.long, leaf.long * 0.27, leaf.turn + sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    middle.ctx.clearRect(0, 0, SMALL * 2, SMALL * 2);
    middle.ctx.drawImage(small.canvas, 0, 0, SMALL * 2, SMALL * 2);
    full.ctx.globalCompositeOperation = 'source-over';
    full.ctx.globalAlpha = 1;
    full.ctx.clearRect(0, 0, WIDE, WIDE);
    full.ctx.drawImage(middle.canvas, 0, 0, WIDE, WIDE);
    full.ctx.globalCompositeOperation = 'destination-out';
    full.ctx.globalAlpha = 0.92;
    full.ctx.drawImage(mask.canvas, 0, 0, WIDE, WIDE);
    return full.canvas;
  };
}
