import { defineTake } from '../../src/modules/film/film.ts';

// Versions side by side: today's street is dragged from the navigation to beside the first version.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/y482vjm71x0sht6t',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  async play({ page, mark, hold, skip, drag, move }) {
    // It opens zoomed all the way out, where pages are only names. Come in off camera and make room at the left.
    await page.mouse.move(325, 300);
    await page.keyboard.down('Control');
    for (let i = 0; i < 11; i++) await page.mouse.wheel(0, -7);
    await page.keyboard.up('Control');
    await page.mouse.wheel(-640, 300);
    await skip(20_000);
    const street = page.getByText('Interactive Street', { exact: true }).first();
    await move(street, 100);
    mark('canvas');
    await drag(street, { x: 575, y: 420 }, 1100);
    mark('dropped');
    await hold(600);
    await skip(12_000);
    mark('beside');
    await hold(2500);
  },
});
