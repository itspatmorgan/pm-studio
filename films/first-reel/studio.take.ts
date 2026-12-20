import { defineTake } from '../../src/modules/film/film.ts';

// Design Studio: from its front page, into a prototype, to the canvas that holds every page of it.
export default defineTake(import.meta, {
  address: '/',
  theme: 'light',
  viewport: { width: 1440, height: 810 },
  density: 2.5,
  camera: 'still',
  async play({ page, mark, hold, click, move, until, skip, pinch, scroll }) {
    mark('home');
    await hold(900);
    await click(page.getByRole('link', { name: 'Prototypes' }).first());
    await until(page.getByText('Rua dos Azulejos', { exact: true }));
    await hold(900);
    mark('open');
    await click(page.getByText('itspatmorgan.com redesign', { exact: true }).first());
    // Zoomed all the way out, a canvas shows names in place of pages: come in a little off camera, and let them load.
    await skip(3000);
    await page.mouse.move(420, 150);
    await page.keyboard.down('Control');
    for (let i = 0; i < 10; i++) await page.mouse.wheel(0, -7);
    await page.keyboard.up('Control');
    await skip(20_000);
    mark('canvas');
    await hold(700);
    await move({ x: 420, y: 150 });
    await pinch(1.15, 2400);
    await scroll(420, 2200);
    await hold(600);
  },
});
