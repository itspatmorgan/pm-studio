import type { Take } from '@module/film';
import { house, visit } from './house.ts';

// The finished house, without the studio around it.
export default {
  ...house,
  alone: true,
  async play({ page, mark, hold, pointer, skip }) {
    await visit(page, skip);
    pointer(false);
    mark('whole');
    await hold(6000);
  },
} satisfies Take;
