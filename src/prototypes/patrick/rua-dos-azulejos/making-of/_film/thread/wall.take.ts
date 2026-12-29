import type { Take } from '@module/film';
import { style } from './street.ts';

// Posts 3, 4 and 8. The facade in 3D: a tile is pulled out, turned, looked at and put back, and the light goes to night. It
// keeps still around each touch, so a sound can be laid on it.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/hhhxhvtfr228aee2',
  viewport: { width: 1280, height: 720 },
  alone: true,
  preroll: 4000,
  async play({ page, mark, hold, click, drag, pointer, move }) {
    // The tile's own card would cover the wall it came from.
    await style(page, 'aside{visibility:hidden!important}');
    mark('wall');
    await move({ x: 700, y: 520 }, 10);
    await hold(1500);
    await click({ x: 470, y: 380 }, 800);
    mark('pull');
    await hold(1300);
    await drag({ x: 480, y: 400 }, { x: 640, y: 372 }, 1100);
    mark('turned');
    await hold(500);
    await drag({ x: 640, y: 372 }, { x: 490, y: 396 }, 900);
    pointer(false);
    mark('face');
    await hold(1000);
    await page.keyboard.press('Escape');
    mark('back');
    await hold(1500);
    pointer(true);
    await click(page.getByRole('button', { name: 'Blue Hour' }), 900);
    mark('night');
    await hold(3000);
  },
} satisfies Take;
