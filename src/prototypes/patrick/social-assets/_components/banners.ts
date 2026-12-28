import { bigMark, markComingLoose } from './big-mark';
import { braille } from './braille';
import { crossfade } from './crossfade';
import { inOrder } from './in-order';
import { oneFeather } from './one-feather';
import { openWings } from './open-wings';
import { planToFeathers } from './plan-to-feathers';
import { planToLines } from './plan-to-lines';
import { planToWings } from './plan-to-wings';
import { ribbonEngraved, ribbonSigned } from './ribbon-and-mark';
import { ruledToRibbon } from './ruled-to-ribbon';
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
  crossfade: { draw: crossfade({ along: 0.36, across: 0.15, long: 0.32 }), on: 'paper' },
  crossfadeToPlumage: { draw: crossfade({ along: 0.2, across: 0.085, long: 0.38 }), on: 'paper' },
  ruledToRibbon: { draw: ruledToRibbon, on: 'paper' },
  ribbonOnSand: { draw: ruledToRibbon, on: 'sand' },
  ribbonAtNight: { draw: ruledToRibbon, on: 'night' },
  ribbonSigned: { draw: ribbonSigned, on: 'paper' },
  ribbonEngraved: { draw: ribbonEngraved, on: 'paper' },
  bigMark: { draw: bigMark, on: 'sand' },
  markComingLoose: { draw: markComingLoose, on: 'sand' },
  flight: { draw: twoInFlight, on: 'night' },
} satisfies Record<string, { draw: Draw; on: Sheet['id'] }>;
