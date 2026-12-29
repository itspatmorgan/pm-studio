import type { Take } from '@module/film';
import { bare, GOLDEN, lightTo, STREET, walk } from './street.ts';

// Posts 1 and 8. The street with nothing over it: at rest at golden hour, and walked along at blue hour.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2,
  alone: true,
  at: GOLDEN,
  preroll: 12000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await bare(page);
    await skip(600);
    mark('golden');
    await hold(2500);
    await lightTo({ page, skip }, 'Blue');
    await walk(page, 'Pombaline');
    await skip(3000);
    await walk(page, 700, 7000);
    mark('blue');
    await hold(6500);
  },
} satisfies Take;
