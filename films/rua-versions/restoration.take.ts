import { defineTake } from '../../src/modules/film/film.ts';

// Rua's first version by itself, close: soot being brushed off a flat wall.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/amd8wttcn94q5m93',
  viewport: { width: 1040, height: 650 },
  alone: true,
  preroll: 6000,
  async play({ mark, hold, drag }) {
    mark('first');
    await hold(200);
    await drag({ x: 450, y: 260 }, { x: 600, y: 310 }, 450);
    await drag({ x: 600, y: 350 }, { x: 440, y: 400 }, 450);
    await drag({ x: 440, y: 450 }, { x: 600, y: 500 }, 450);
    await hold(2500);
  },
});
