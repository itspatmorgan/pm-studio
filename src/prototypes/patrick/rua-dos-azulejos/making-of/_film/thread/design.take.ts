import type { Take } from '@module/film';
import { quiet } from '../../../early-versions/_film/evolution/quiet.ts';
import { GOLDEN, noGuitar, openForm, STREET } from './street.ts';

// Post 9. A house designed from start to finish: two traditions tried, a swallow in blue and white, a color tried, and done.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 1.75,
  alone: true,
  sound: true,
  at: GOLDEN,
  preroll: 11000,
  before: noGuitar,
  async play({ page, mark, hold, skip, click, move, pointer }) {
    await quiet(page);
    await openForm({ page, skip });
    const pick = (name: string | RegExp) => page.locator('form').getByRole('button', { name }).last();
    await move({ x: 900, y: 560 }, 10);
    mark('empty');
    await hold(700);
    await click(pick(/^Hispano-Moresque/), 700);
    mark('first');
    await hold(800);
    await click(pick(/^Pattern Carpets/), 500);
    mark('second');
    await hold(900);
    await click(pick(/^Blue and White/), 550);
    mark('tradition');
    await hold(500);
    await click(pick('Next'), 550);
    await hold(300);
    await click(pick(/^Swallow/), 600);
    mark('swallow');
    await hold(900);
    await click(pick('Next'), 550);
    await hold(300);
    await click(pick(/^Turquoise/), 550);
    mark('turquoise');
    await hold(950);
    await click(pick(/^Traditional/), 550);
    mark('blue');
    await hold(800);
    await click(pick('Finish'), 600);
    mark('finish');
    pointer(false);
    await hold(2200);
  },
} satisfies Take;
