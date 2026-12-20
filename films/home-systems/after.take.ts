import { defineTake } from '../../src/modules/film/film.ts';
import { asPurple, CARD, CLOSE, house, visit } from './house.ts';

// The same house, framed the same way, as the system's new color reaches it.
export default defineTake(import.meta, {
  ...house,
  async play({ page, mark, hold, look, pointer, skip }) {
    const view = await visit(page, skip);
    await asPurple(view);
    await look(CARD, CLOSE);
    await skip(1500);
    pointer(false);
    // It turns as the button it came through is turning, so the two read as one change.
    await view.evaluate('recolor(1300)');
    mark('arrives');
    await hold(6000);
  },
});
