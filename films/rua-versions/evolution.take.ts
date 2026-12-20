import { defineTake } from '../../src/modules/film/film.ts';

// Every version on one canvas, in the studio: from the first, along to today's street.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/y482vjm71x0sht6t',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  async play({ page, mark, hold, skip, scroll, pointer }) {
    pointer(false);
    // It opens zoomed all the way out, where pages are only names. Come in off camera, at the first version, and let them load.
    await page.mouse.move(325, 300);
    await page.keyboard.down('Control');
    for (let i = 0; i < 9; i++) await page.mouse.wheel(0, -7);
    await page.keyboard.up('Control');
    await page.mouse.wheel(0, 300);
    await skip(20_000);
    mark('first');
    await hold(400);
    await scroll({ dx: 3480 }, 2300);
    mark('today');
    await hold(1500);
  },
});
