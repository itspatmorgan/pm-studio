import { defineTake } from '../../src/modules/film/film.ts';
import { house, visit } from './house.ts';

// The finished house, without the studio around it.
export default defineTake(import.meta, {
  ...house,
  alone: true,
  async play({ page, mark, hold, pointer, skip }) {
    await visit(page, skip);
    pointer(false);
    mark('whole');
    await hold(6000);
  },
});
