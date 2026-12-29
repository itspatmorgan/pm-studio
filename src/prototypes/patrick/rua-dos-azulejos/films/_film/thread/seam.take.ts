import type { Take } from '@module/film';
import { bare, DAY, STREET, style, walk } from './street.ts';

// Post 6. A house on the street, where it meets the next: the hard seam between their pictures, the drainpipe and lamp that cover it, and
// a walk past them. The stills before it (06-one-street/) have this house in the very place it has here.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 3,
  alone: true,
  at: DAY,
  preroll: 11000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await bare(page);
    await walk(page, 'Blue and White');
    await style(page, '[class*=drainpipe],[class*=lanternFrame]{display:none!important}');
    await skip(3000);
    mark('seam');
    await hold(3500);
    await style(page, '');
    await skip(400);
    mark('drainpipe');
    await hold(1200);
    await walk(page, 1500, 7000);
    mark('walk');
    await hold(6500);
  },
} satisfies Take;
