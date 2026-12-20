import { defineTake } from '../../src/modules/film/film.ts';

// The thinking beside the work: from the street to the brief it answers.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  preroll: 10_000,
  async play({ page, mark, hold, click, scroll }) {
    mark('beside');
    await hold(200);
    await click(page.getByText('Design Brief', { exact: true }).first());
    mark('brief');
    await hold(700);
    await scroll(260, 900);
    await hold(1800);
  },
});
