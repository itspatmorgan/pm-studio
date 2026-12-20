import { defineTake } from '../../src/modules/film/film.ts';

// Design Studio on a phone: its front page, then every prototype.
export default defineTake(import.meta, {
  address: '/',
  theme: 'light',
  viewport: { width: 432, height: 768 },
  density: 2.5,
  camera: 'still',
  touch: true,
  async play({ page, mark, hold, click, scroll, until }) {
    mark('home');
    await hold(1000);
    await scroll(760, 2600);
    await hold(400);
    await scroll(-760, 900);
    mark('open');
    await click(page.getByRole('link', { name: 'Prototypes' }).last());
    await until(page.getByText('itspatmorgan.com redesign', { exact: true }));
    await hold(900);
    await scroll(1500, 3200);
    await hold(500);
  },
});
