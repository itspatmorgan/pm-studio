import { defineTake } from '../../src/modules/film/film.ts';
import { purple } from './colors.ts';

// The system's button, live, as the new color reaches it.
export default defineTake(import.meta, {
  address: '/systems/mjtm3petbytyk4py/components/button',
  viewport: { width: 1440, height: 900 },
  density: 2.7,
  async play({ page, mark, hold, look, pointer, skip }) {
    await purple(page);
    await look({ x: 640, y: 590 }, 2);
    await skip(1500);
    pointer(false);
    mark('in');
    await hold(1400);
    await page.evaluate('recolor(1300)');
    await hold(3500);
  },
});
