import type { Take } from '@module/film';
import { bare, GOLDEN, STREET, walk } from './street.ts';

// Post 4. The Pombaline house on the street, wearing the tile Nano Banana made.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2.2,
  alone: true,
  at: GOLDEN,
  preroll: 11000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await bare(page);
    await walk(page, 'Pombaline');
    await skip(3000);
    mark('house');
    await hold(5000);
  },
} satisfies Take;
