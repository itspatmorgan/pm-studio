import { defineTake } from '../../src/modules/film/film.ts';
import { quiet } from '../first-reel/rua.take.ts';

// The street as it is now: its name is painted, the view draws back to the houses, and one is tiled.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  alone: true,
  at: '2026-12-10T17:04:00Z',
  preroll: 600,
  async play({ page, mark, hold, click, pointer }) {
    await quiet(page);
    pointer(false);
    mark('sign');
    await hold(7500);
    pointer(true);
    await click(page.getByRole('button', { name: /Design your house/ }).first());
    mark('tiles');
    await hold(1100);
    await click(page.getByRole('button', { name: /^Hispano-Moresque/ }).last());
    await hold(900);
    await click(page.getByRole('button', { name: /^Modernist/ }).last());
    await hold(2500);
  },
});
