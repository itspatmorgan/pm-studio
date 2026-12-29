import type { Take } from '@module/film';
import { asOf, round } from '../visuals/rounds.ts';

// The picture that shares it, with the rounds it took.
export default {
  ...round(3),
  async play({ page, mark, hold, move, pointer, skip }) {
    await asOf(page, 3);
    await move({ x: 1180, y: 600 }, 0);
    await skip(1500);
    pointer(false);
    mark('card');
    await hold(4500);
  },
} satisfies Take;
