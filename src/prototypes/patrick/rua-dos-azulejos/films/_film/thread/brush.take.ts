import type { Take } from '@module/film';
import { style } from './street.ts';

// Post 2. The first version: soot brushed off a wall until its color comes back. Filmed close enough to crop to a few tiles.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/amd8wttcn94q5m93',
  viewport: { width: 1280, height: 720 },
  density: 3,
  alone: true,
  preroll: 6000,
  async play({ page, mark, hold, move, pointer }) {
    pointer(false);
    // What to do next, said over the wall.
    await style(page, '[class*=toastBanner],[class*=touchPrompt]{visibility:hidden!important}');
    await page.mouse.move(470, 250);
    mark('dirty');
    await hold(500);
    // One long stroke, back and forth, its rows close enough that no soot is left between them. Slow, then sure of itself.
    await page.mouse.down();
    for (let i = 0; i < 16; i++) {
      const y = 246 + i * 26;
      const [from, to] = i % 2 ? [814, 468] : [468, 814];
      await move({ x: from, y }, 60);
      await move({ x: to, y: y + 8 }, i < 3 ? 760 : i < 6 ? 520 : 360);
    }
    await page.mouse.up();
    await page.mouse.move(1100, 420);
    mark('clean');
    await hold(1800);
  },
} satisfies Take;
