import { defineTake } from '../../src/modules/film/film.ts';
import { front, to } from './front.ts';

// Home again, with the prototype featured where it was, then back to the top of the page.
export default defineTake(import.meta, {
  ...front,
  async play({ page, mark, hold, pointer, scroll, skip }) {
    await to(page, 440);
    await skip(3000);
    pointer(false);
    mark('back');
    await hold(4300);
    await scroll(-440, 1600);
    mark('top');
    await hold(3000);
  },
});
