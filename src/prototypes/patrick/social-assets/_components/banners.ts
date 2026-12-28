import { braille } from './braille';
import { inOrder } from './in-order';
import { oneFeather } from './one-feather';
import { openWings } from './open-wings';
import { planToFeathers } from './plan-to-feathers';
import { planToLines } from './plan-to-lines';
import { planToWings } from './plan-to-wings';
import { thread } from './thread';
import { twoInFlight } from './two-in-flight';
import { wingsToTheRight } from './wings-to-the-right';
import type { Draw } from './drawing';
import type { Sheet } from '@/systems/uads/components/ink';

/** The directions both banners are drawn in, so LinkedIn and X can match. */
export const banners = {
  planOnPaper: { draw: planToWings(), on: 'paper' },
  planAtNight: { draw: planToWings(), on: 'night' },
  featherOnSand: { draw: oneFeather({ from: [-0.02, 1.02], bend: [0.6, 1.0], to: [1.04, -0.12], wide: 0.46, barbs: 34 }), on: 'sand' },
  wingsToTheRight: { draw: wingsToTheRight(), on: 'paper' },
  openWings: { draw: openWings(), on: 'paper' },
  inOrder: { draw: inOrder, on: 'paper' },
  planToLines: { draw: planToLines(), on: 'paper' },
  braille: { draw: braille, on: 'paper' },
  thread: { draw: thread, on: 'night' },
  planToFeathers: { draw: planToFeathers(), on: 'paper' },
  flight: { draw: twoInFlight, on: 'night' },
} satisfies Record<string, { draw: Draw; on: Sheet['id'] }>;
