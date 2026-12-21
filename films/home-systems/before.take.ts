import { defineTake } from '../../src/modules/film/film.ts';
import { asPurple, CARD, CLOSE, house, visit } from './house.ts';

// The house with the system's colors as they come: Material's purple, beside a tile painted in cobalt.
export default defineTake(import.meta, {
  ...house,
  async play({ page, mark, hold, click, look, skip }) {
    const view = await visit(page, skip);
    await asPurple(view);
    await skip(500);
    mark('purple');
    await hold(400);
    await click({ x: 1218, y: 843 }, 900);
    mark('ask');
    await look(CARD, CLOSE);
    await hold(4500);
  },
});
