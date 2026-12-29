import type { Take } from '@module/film';
import { front, to } from './front.ts';

// Home again, with the prototype featured where it was, then back to the top of the page.
export default {
  ...front,
  async play({ page, mark, hold, move, scroll, skip }) {
    await to(page, 384);
    // Where Home was pressed.
    await move({ x: 24, y: 112 }, 0);
    await skip(3000);
    mark('back');
    await hold(500);
    await move({ x: 560, y: 440 }, 1200);
    await hold(1200);
    await scroll(-384, 1600);
    mark('top');
    await hold(3000);
  },
} satisfies Take;
