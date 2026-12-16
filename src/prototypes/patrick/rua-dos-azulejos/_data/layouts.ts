// How each house is laid out, and the rule that keeps the street varied: a new house never looks built to the same plan
// as the ones it stands between. What stays the same on every house is its height, its three floors and its stone.

export interface Layout {
  /** Windows across an upper floor. */
  across: number;
  width: 'narrow' | 'regular' | 'wide';
  door: 'left' | 'center' | 'right';
  /** The upper floors' balconies: one for each window, one long one shared, or only here and there. */
  balconies: 'each' | 'shared' | 'some';
}

/** The blank house, which a new one always stands beside. */
export const EMPTY_LAYOUT: Layout = { across: 2, width: 'regular', door: 'left', balconies: 'each' };

/** The seven historical houses, by their tradition's ID. */
export const ERA_LAYOUTS: Record<string, Layout> = {
  'maria-keil-modernist': { across: 4, width: 'regular', door: 'right', balconies: 'shared' },
  'viuva-lamego-intendente': { across: 2, width: 'regular', door: 'center', balconies: 'each' },
  'estampilha-camelia-lapa': { across: 1, width: 'narrow', door: 'right', balconies: 'some' },
  'pombaline-bica': { across: 2, width: 'regular', door: 'center', balconies: 'each' },
  'azul-e-branco': { across: 3, width: 'regular', door: 'center', balconies: 'some' },
  'ponta-de-diamante-alfama': { across: 4, width: 'wide', door: 'left', balconies: 'shared' },
  'hispano-moresque': { across: 3, width: 'regular', door: 'center', balconies: 'some' },
};

/** A plan a new house can be built to, and what that asks the model for. */
export interface Plan extends Layout {
  id: string;
  asks: string;
}

export const PLANS: Plan[] = [
  {
    id: 'narrow',
    across: 1,
    width: 'narrow',
    door: 'right',
    balconies: 'some',
    asks: 'A very NARROW, tall house, one bay wide. Top floor: a single window in the middle with louvered wooden shutters folded open and a flower box, no balcony. Middle floor: one broad glazed double door under a fanlight, with a generous wrought-iron balcony full of plants. Ground floor: a paneled entrance door on the RIGHT and one small barred window on the left.',
  },
  {
    id: 'narrow-pair',
    across: 2,
    width: 'narrow',
    door: 'left',
    balconies: 'shared',
    asks: 'A NARROW, tall house with two slim openings close together on each upper floor. Top floor: two small windows with plain stone frames, no balcony. Middle floor: two tall French doors sharing ONE balcony across the house. Ground floor: a plain painted door on the LEFT and one tall barred window on the right.',
  },
  {
    id: 'arcade',
    across: 5,
    width: 'regular',
    door: 'right',
    balconies: 'shared',
    asks: 'Top floor: an arcade of FIVE small round-arched windows close together in the middle of the wall, joined by slender stone columns, no shutters. Middle floor: ONE very wide stone-framed opening in the center with three glazed doors side by side, on one broad wrought-iron balcony, and plain tiled wall on both sides. Ground floor: an arched timber entrance door on the RIGHT and two barred windows on the left.',
  },
  {
    id: 'oval',
    across: 2,
    width: 'regular',
    door: 'center',
    balconies: 'each',
    asks: 'Top floor: three small oval windows with carved stone surrounds, no balconies. Middle floor: two very tall arched French doors far apart, each with its own rounded wrought-iron balcony. Ground floor: a grand carved limestone portal with a wooden door in the CENTER, and one small square barred window on each side.',
  },
  {
    id: 'three',
    across: 3,
    width: 'regular',
    door: 'left',
    balconies: 'some',
    asks: 'Top floor: three tall windows with shutters, the middle one only with a balcony. Middle floor: three tall windows with stone sills and flower boxes, no balconies. Ground floor: a tall arched door on the LEFT and two barred windows.',
  },
  {
    id: 'four',
    across: 4,
    width: 'wide',
    door: 'right',
    balconies: 'shared',
    asks: 'A WIDE merchant’s house, four bays across. Top floor: four small, nearly square windows with wooden shutters, no balconies. Middle floor: four tall French doors opening on ONE long continuous wrought-iron balcony on carved stone brackets. Ground floor: a large arched carriage doorway with old double doors in the third bay, to the RIGHT of center, and a barred window in each of the other bays.',
  },
  {
    id: 'five',
    across: 5,
    width: 'wide',
    door: 'center',
    balconies: 'each',
    asks: 'A WIDE, regular house, five slim bays across, in the orderly way Lisbon was rebuilt after 1755. Top floor: five plain sash windows with stone sills. Middle floor: five slim French doors, each with its own small straight iron balcony. Ground floor: a plain stone-framed double door in the CENTER, and two barred windows on each side.',
  },
];

const TRAITS = ['across', 'width', 'door', 'balconies'] as const;

/** How many of the four things two neighbors share. */
export const alike = (a: Layout, b: Layout) => TRAITS.filter(trait => a[trait] === b[trait]).length;

/**
 * Whether two houses can stand side by side: they never have the same number of windows across and the same doorway,
 * nor more than two things in common.
 */
export const isVaried = (a: Layout, b: Layout) => alike(a, b) <= 2 && !(a.across === b.across && a.door === b.door);

/** A plan for a house between these, at random from the ones that differ enough from both and share the least. */
export function planBetween(neighbors: Layout[]): Plan {
  const likeness = (plan: Plan) =>
    neighbors.reduce((sum, house) => sum + alike(plan, house) + (isVaried(plan, house) ? 0 : 10), 0);
  const least = Math.min(...PLANS.map(likeness));
  const good = PLANS.filter(plan => likeness(plan) <= least + 1);
  return good[Math.floor(Math.random() * good.length)]!;
}
