import type { Take } from '@module/film';
import { bare, DAY, STREET, walk } from './street.ts';

// Post 1. One walk past the finished houses by day, without a cut, to where the street ends and Lisbon opens up behind it.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2,
  alone: true,
  at: DAY,
  preroll: 12000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await bare(page);
    await walk(page, 'Flor');
    await skip(3000);
    mark('walk');
    await hold(400);
    await walk(page, 'end', 12_000);
    await hold(16_000);
  },
} satisfies Take;
