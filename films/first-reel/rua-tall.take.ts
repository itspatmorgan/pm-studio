import { defineTake } from '../../src/modules/film/film.ts';
import rua, { quiet } from './rua.take.ts';

// The same street on a phone.
export default defineTake(import.meta, {
  ...rua,
  viewport: { width: 432, height: 768 },
  density: 2.5,
  touch: true,
  async play({ page, mark, hold, click, scroll, skip }) {
    await quiet(page);
    mark('sign');
    await hold(10500);
    await click({ x: 216, y: 275 });
    mark('tiles');
    await hold(1100);
    for (const name of [/^Hispano-Moresque/, /^Blue and White/, /^Pombaline/]) {
      await click(page.getByRole('button', { name }).last());
      await hold(1050);
    }
    await hold(400);
    await click(page.getByRole('button', { name: 'Close' }).last());
    await skip(1500);
    mark('walk');
    await click(page.getByText('Tour the street').last());
    await hold(2600);
    for (let i = 0; i < 2; i++) {
      await click(page.getByText('Next house').last());
      await hold(2400);
    }
  },
});
