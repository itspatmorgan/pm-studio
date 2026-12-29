import type { Take } from '@module/film';
import { front, to } from './front.ts';

// Home again, at the top of the page, where the film ends as it opened.
export default {
  ...front,
  async play({ page, mark, hold, move, skip }) {
    await to(page, 0);
    // Where Home was pressed.
    await move({ x: 24, y: 112 }, 0);
    await skip(3000);
    mark('back');
    await hold(500);
    // Where the film's first shot has it.
    await move({ x: 640, y: 440 }, 1200);
    await hold(3000);
  },
} satisfies Take;
