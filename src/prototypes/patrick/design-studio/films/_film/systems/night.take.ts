import type { Take } from '@module/film';
import { house, visit } from './house.ts';

// The same house after dark, in the same place on the screen. Its controls go dark with it, from the system's own dark colors.
export default {
  ...house,
  at: '2026-12-10T22:10:00Z',
  async play({ page, mark, hold, pointer, skip }) {
    await visit(page, skip);
    pointer(false);
    mark('whole');
    await hold(6000);
  },
} satisfies Take;
