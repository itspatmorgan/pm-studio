import { defineTake } from '../../src/modules/film/film.ts';

// The second version: the facade in 3D, and a tile coming out of it.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/hhhxhvtfr228aee2',
  viewport: { width: 1440, height: 900 },
  alone: true,
  preroll: 4000,
  async play({ mark, hold, click, drag }) {
    mark('wall');
    await hold(500);
    await click({ x: 470, y: 420 });
    mark('tile');
    await hold(1400);
    await drag({ x: 640, y: 430 }, { x: 800, y: 400 }, 900);
    await hold(2500);
  },
});
