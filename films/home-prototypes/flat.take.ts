import { defineTake } from '../../src/modules/film/film.ts';
import { flatten, opened } from './quiet.ts';

// The opening before it had any depth: the painted wall with nothing behind it. It's today's, with the city and the branch
// taken away, because the version that had only a wall was never kept.
export default defineTake(import.meta, {
  ...opened,
  async play({ page, mark, hold, click, look, skip }) {
    await flatten(page);
    await skip(1500);
    mark('flat');
    await hold(500);
    await click({ x: 520, y: 420 }, 900);
    mark('ask');
    await look({ x: 560, y: 520 }, 1.5);
    await hold(5000);
  },
});
