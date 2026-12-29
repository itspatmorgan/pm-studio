import type { Take } from '@module/film';
import { blue } from './front.ts';

// The system the street is made with.
export default {
  address: '/systems/mjtm3petbytyk4py/components/button',
  viewport: { width: 1440, height: 900 },
  density: 2,
  async play({ page, mark, hold, pointer, skip }) {
    await blue(page);
    await skip(1000);
    pointer(false);
    mark('system');
    await hold(4500);
  },
} satisfies Take;
