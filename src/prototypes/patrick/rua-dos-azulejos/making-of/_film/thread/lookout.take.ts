import type { Take } from '@module/film';
import { bare, DAY, press, STREET, walk } from './street.ts';

// Post 5. The end of the street, never leaving it: its light goes from day to night and round to day again, and then it rains. The
// view drifts to the end all the while, so what's near slides past what's far.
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
    await walk(page, 'end');
    await skip(500);
    await walk(page, -170);
    await skip(2500);
    mark('day');
    await walk(page, 'end', 17_000);
    await hold(1800);
    for (const light of ['golden', 'blue', 'night']) {
      await press(page, 'Light');
      mark(light);
      await hold(2500);
    }
    // After night comes Lisbon's own light, which is day.
    await press(page, 'Light');
    mark('morning');
    await hold(2300);
    await press(page, 'Weather');
    mark('rain');
    await hold(6000);
  },
} satisfies Take;
