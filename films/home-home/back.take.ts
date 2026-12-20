import { defineTake } from '../../src/modules/film/film.ts';
import { front, to } from './front.ts';

// Home again, with the street first among everything else made here.
export default defineTake(import.meta, {
  ...front,
  async play({ page, mark, hold, pointer, scroll, skip }) {
    await to(page, 440);
    await skip(3000);
    pointer(false);
    mark('back');
    await hold(4300);
    await scroll(520, 2600);
    mark('all');
    await hold(3000);
  },
});
