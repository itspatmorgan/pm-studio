import { defineTake } from '../../src/modules/film/film.ts';
import { asOf, directed, round } from './rounds.ts';

// The second round arrives, and what would make it better.
export default defineTake(import.meta, {
  ...round(2),
  async play({ page, mark, hold, click, move, skip }) {
    await asOf(page, 2);
    await move({ x: 1180, y: 600 }, 0);
    await skip(1500);
    mark('arrives');
    await hold(900);
    await click({ x: 856, y: 480 }, 800);
    mark('ask');
    await hold(2900);
    await directed(page);
    mark('directed');
    await hold(2500);
  },
});
