import type { Page } from 'playwright';
import { defineTake } from '../../src/modules/film/film.ts';
import { quiet, viewOf } from './quiet.ts';

/** Rests on the street once the view has drawn back. What you can do there arrives when that move says it's finished, so it never
 *  does. */
const rest = (page: Page) =>
  viewOf(page).evaluate(() => {
    const find = () => {
      for (const a of document.getAnimations()) if (a.effect?.getTiming().duration === 3600) a.onfinish = null;
      requestAnimationFrame(find);
    };
    find();
  });

// The opening as it is: its name is painted with Lisbon behind, and the view draws back, each layer at its own speed.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  preroll: 600,
  async play({ page, mark, hold, pointer }) {
    await quiet(page);
    await rest(page);
    pointer(false);
    mark('opening');
    await hold(9000);
  },
});
