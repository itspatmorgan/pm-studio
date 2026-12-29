import type { Take } from '@module/film';
import { bare, GOLDEN, lightTo, press, STREET, walk } from './street.ts';

// Post 7. Flor de Limão after dark, lit by the picture of its windows alone, and then the rain.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2,
  alone: true,
  at: GOLDEN,
  preroll: 11000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await bare(page);
    await lightTo({ page, skip }, 'After Dark');
    await walk(page, 'Flor');
    await skip(3500);
    mark('night');
    await hold(4200);
    await press(page, 'Weather');
    mark('rain');
    await hold(6500);
  },
} satisfies Take;
