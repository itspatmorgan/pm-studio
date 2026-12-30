import type { Take } from '@module/film';
import { bare, DAY, STREET, walk } from './street.ts';

// Post 1. The Pombaline house, held still while its edit draws back from one of its tiles, then a slow step along the street, slow enough to look at
// each house.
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
    mark('house');
    await hold(4600);
    await walk(page, 230, 5500);
    await hold(6000);
  },
} satisfies Take;
