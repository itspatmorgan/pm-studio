import { defineTake } from '../../src/modules/film/film.ts';

// The thinking beside the work: from the street to the brief it answers.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  preroll: 10_000,
  async play({ page, mark, hold, click, move, scroll }) {
    mark('beside');
    await hold(200);
    await click(page.getByText('Design Brief', { exact: true }).first());
    mark('brief');
    await hold(150);
    await move({ x: 1120, y: 560 }, 450);
    // Down to “It rains when Lisbon does”, which the film has just shown.
    await scroll(370, 900);
    await hold(2000);
  },
});
