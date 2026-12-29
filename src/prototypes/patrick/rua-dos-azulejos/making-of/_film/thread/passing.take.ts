import type { Take } from '@module/film';
import { bare, DAY, STREET, walk } from './street.ts';

// Post 8. The street by day, walked along, for the desk's sound to go on over.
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
    await walk(page, 'Pombaline');
    await skip(3000);
    await walk(page, 900, 9000);
    await skip(1500);
    mark('street');
    await hold(6500);
  },
} satisfies Take;
