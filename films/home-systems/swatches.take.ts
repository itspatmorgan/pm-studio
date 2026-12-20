import { defineTake } from '../../src/modules/film/film.ts';
import { purple } from './colors.ts';

// The system's colors, and the one that every control takes its own from.
export default defineTake(import.meta, {
  address: '/systems/mjtm3petbytyk4py/colors',
  viewport: { width: 1440, height: 900 },
  density: 2.2,
  async play({ page, mark, hold, click, look, skip }) {
    await purple(page);
    await look({ x: 718, y: 400 }, 1.6);
    await skip(1500);
    mark('colors');
    await hold(1000);
    await click({ x: 320, y: 312 }, 700);
    mark('swatch');
    await hold(3200);
    await page.evaluate('recolor(700)');
    mark('changes');
    await hold(3000);
  },
});
