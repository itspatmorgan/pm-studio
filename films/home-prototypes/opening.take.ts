import { defineTake } from '../../src/modules/film/film.ts';
import { quiet } from './quiet.ts';

// The opening as it is: its name is painted with Lisbon behind, and the view draws back, each layer at its own speed.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  preroll: 600,
  async play({ page, mark, hold, pointer }) {
    await quiet(page);
    pointer(false);
    mark('opening');
    await hold(9000);
  },
});
