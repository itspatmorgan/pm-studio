import { defineTake } from '../../src/modules/film/film.ts';
import { asOf, round } from './rounds.ts';

// The third round, beside the two that led to it, and the pick.
export default defineTake(import.meta, {
  ...round(3),
  async play({ page, mark, hold, click, move, skip }) {
    await asOf(page, 3);
    await move({ x: 1180, y: 600 }, 0);
    await skip(1500);
    mark('arrives');
    await hold(1900);
    await click({ x: 462, y: 751 }, 1000);
    mark('picked');
    await hold(4000);
  },
});
