import { defineTake } from '../../src/modules/film/film.ts';
import { purple } from './colors.ts';

// The system's switch, live, as the new color reaches it.
export default defineTake(import.meta, {
  address: '/systems/mjtm3petbytyk4py/components/switch',
  viewport: { width: 1440, height: 900 },
  density: 2.7,
  async play({ page, mark, hold, look, pointer, skip }) {
    await purple(page);
    await look({ x: 640, y: 440 }, 2);
    await skip(1500);
    pointer(false);
    mark('in');
    await hold(500);
    await page.evaluate('recolor(600)');
    await hold(3500);
  },
});
