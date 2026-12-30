import type { Take } from '@module/film';
import { blue, held } from './front.ts';

// The system the street is made with, and the way back to Home.
export default {
  address: '/systems/mjtm3petbytyk4py/components/button',
  viewport: { width: 1440, height: 900 },
  density: 2,
  async play({ page, mark, hold, click, move, skip }) {
    await blue(page);
    await held(page);
    // Where the link to it was pressed.
    await move({ x: 154, y: 56 }, 0);
    await skip(1000);
    mark('system');
    await hold(2000);
    await click(page.getByRole('link', { name: 'Home', exact: true }).first(), 900);
    mark('leaves');
    await hold(2000);
  },
} satisfies Take;
