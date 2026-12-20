import { defineTake } from '../../src/modules/film/film.ts';
import { CARD, CLOSE, house, visit } from './house.ts';

// The same house, framed the same way, already in the system's new color: the prototype inherits it.
export default defineTake(import.meta, {
  ...house,
  async play({ page, mark, hold, look, pointer, skip }) {
    const view = await visit(page, skip);
    await look(CARD, CLOSE);
    await skip(1500);
    pointer(false);
    mark('arrives');
    await hold(6000);
  },
});
