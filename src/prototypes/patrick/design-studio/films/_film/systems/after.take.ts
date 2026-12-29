import type { Take } from '@module/film';
import { CARD, CLOSE, house, visit } from './house.ts';

// The same house, framed the same way, already in the system's new color: the prototype inherits it. The camera
// draws back from it to the whole studio.
export default {
  ...house,
  async play({ page, mark, hold, look, wide, pointer, skip }) {
    await visit(page, skip);
    await look(CARD, CLOSE);
    await skip(1500);
    pointer(false);
    mark('arrives');
    await hold(2300);
    wide();
    mark('back');
    await hold(4000);
  },
} satisfies Take;
