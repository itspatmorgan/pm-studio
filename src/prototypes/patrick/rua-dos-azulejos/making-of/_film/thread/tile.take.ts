import type { Take } from '@module/film';
import { style } from './street.ts';

// Posts 4 and 8. One tile of the 3D facade: lifted out and set back, then held still, close up.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/hhhxhvtfr228aee2',
  viewport: { width: 1280, height: 720 },
  density: 2.4,
  alone: true,
  preroll: 4000,
  async play({ page, mark, hold, skip, click, move, pointer }) {
    await style(page, 'aside{visibility:hidden!important}');
    await page.getByRole('button', { name: 'Blue Hour' }).click();
    await skip(2500);
    await move({ x: 560, y: 470 }, 10);
    await click({ x: 470, y: 380 }, 500);
    mark('out');
    await hold(1300);
    await page.keyboard.press('Escape');
    mark('in');
    await hold(1500);
    await page.getByRole('button', { name: 'Golden Hour' }).click();
    pointer(false);
    await page.mouse.click(470, 380);
    await skip(2500);
    mark('tile');
    await hold(2600);
  },
} satisfies Take;
