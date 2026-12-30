import type { Take } from '@module/film';
import { bare, DAY, STREET, walk } from './street.ts';

// Post 1. The street's own opening: its name is painted on the tiles of its wall, then the view draws back and goes along it to the other end, without
// a cut.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2,
  alone: true,
  at: DAY,
  preroll: 0,
  async play({ page, mark, hold, pointer }) {
    pointer(false);
    await bare(page);
    mark('sign');
    await hold(6300);
    mark('walk');
    // The end is further on once the page has let go of its opening, so this goes past it. The street stops by itself.
    const left = await page.evaluate(() => {
      const street = [...document.querySelectorAll<HTMLElement>('*')].find(e => e.scrollWidth > e.clientWidth + 3000)!;
      return street.scrollWidth - street.clientWidth - street.scrollLeft;
    });
    await walk(page, left + 90, 10_500);
    await hold(14_500);
  },
} satisfies Take;
