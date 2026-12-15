import type { Picture } from './pictures';

// Each is drawn here as a 100-unit tile, in the same cobalt on white as the pictures. Colors are the next question.
const INK = '#2f55a0';
const WASH = '#9db4d9';
const WHITE = '#e9ebe6';

const turned = (shape: string, times = 4) =>
  Array.from({ length: times }, (_, i) => `<g transform="rotate(${(360 / times) * i} 50 50)">${shape}</g>`).join('');
const path = (d: string, fill = INK) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, width: number, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circle = (r: number, fill = INK, x = 50, y = 50) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const star = (r: number, fill = INK) => turned(path(`M50 ${50 - r}L${50 + r} 50L50 ${50 + r}L${50 - r} 50Z`, fill), 8);
const tile = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="M0 0H100V100H0Z" fill="${WHITE}"/>${body}</svg>`)}`;

const LEAF = 'M50 50C22 48 10 32 8 8C32 10 48 22 50 50Z';
const SQUARES = 'M50 10L90 50L50 90L10 50ZM22 22H78V78H22ZM0 0L22 22M100 0L78 22M0 100L22 78M100 100L78 78';

const PATTERNS = {
  star: {
    name: 'Star',
    prompt: 'A large eight-pointed star, with parts of more stars at the corners',
    image: tile(turned(path('M0 0H26L16 16L0 26Z', WASH)) + star(44) + star(33, WHITE) + star(26, WASH) + star(13)),
  },
  interlace: {
    name: 'Interlace',
    prompt: 'Bands that weave over and under each other in a geometric interlace around a small star',
    image: tile(line(SQUARES, 11) + line(SQUARES, 5, WHITE) + star(15, WASH) + star(7)),
  },
  flower: {
    name: 'Flower',
    prompt: 'One stylized, symmetrical flower seen from above, with a quarter of another flower in each corner',
    image: tile(
      turned(path('M50 50C36 34 38 14 50 8C62 14 64 34 50 50Z'), 8) +
        turned(path('M50 42C46 32 47 24 50 18C53 24 54 32 50 42Z', WASH), 8) +
        circle(9, WHITE) +
        circle(5) +
        turned(circle(17, WASH, 0, 0) + circle(8, INK, 0, 0)),
    ),
  },
  lattice: {
    name: 'Lattice',
    prompt: 'A diagonal lattice of crossing bands, with a small flower in each opening',
    image: tile(
      line('M0 50L50 0L100 50L50 100Z', 12, WASH) +
        line('M0 50L50 0L100 50L50 100Z', 5) +
        turned(circle(8, INK, 50, 37) + circle(8, INK, 0, 13) + circle(8, INK, 13, 0)) +
        circle(5, WASH) +
        turned(circle(5, WASH, 0, 0)),
    ),
  },
  leaves: {
    name: 'Leaves',
    prompt: 'Curling stylized leaves that grow from the center to each corner, mirrored on every side',
    image: tile(
      turned(path(LEAF) + line('M46 46L16 16', 2, WHITE)) +
        turned(path('M50 46C42 34 43 20 50 8C57 20 58 34 50 46Z', WASH)) +
        circle(7, WHITE) +
        circle(4),
    ),
  },
  quatrefoil: {
    name: 'Quatrefoil',
    prompt: 'A four-lobed quatrefoil frame with a small flower inside it, linked to its neighbors',
    image: tile(
      turned(circle(24, INK, 50, 28)) +
        turned(circle(18, WHITE, 50, 28)) +
        path('M28 28H72V72H28Z', WHITE) +
        turned(path('M50 50C42 42 42 32 50 24C58 32 58 42 50 50Z'), 4) +
        circle(5, WASH) +
        turned(circle(16, WASH, 0, 0)),
    ),
  },
  diamond: {
    name: 'Diamond',
    prompt: 'A faceted pyramid like a cut stone, with each of its four sides in a different shade',
    image: tile(
      path('M0 0H100L50 50Z', '#c9d5ea') +
        path('M100 0V100L50 50Z', '#6f8fc6') +
        path('M100 100H0L50 50Z', INK) +
        path('M0 100V0L50 50Z', WASH) +
        line('M0 0L100 100M100 0L0 100M0 0H100V100H0Z', 2, WHITE),
    ),
  },
  checker: {
    name: 'Checkers',
    prompt: 'A diagonal checkerboard of plain squares',
    image: tile(
      [0, 1, 2]
        .flatMap(x => [0, 1, 2].map(y => path(`M${x * 50} ${y * 50 - 25}l25 25l-25 25l-25 -25Z`)))
        .join('') + turned(path('M25 16L34 25L25 34L16 25Z', WASH)),
    ),
  },
  petals: {
    name: 'Petals',
    prompt: 'Overlapping circles whose crossings make a grid of four-petaled shapes',
    image: tile(turned(path('M0 50A50 50 0 0 0 50 0A50 50 0 0 0 0 50Z')) + circle(8, WASH) + turned(circle(8, WASH, 0, 0))),
  },
  halves: {
    name: 'Half circles',
    prompt: 'Flat half circles, each turned a different way',
    image: tile(
      path('M0 25A25 25 0 0 1 50 25Z') +
        path('M75 0A25 25 0 0 1 75 50Z', WASH) +
        path('M25 50A25 25 0 0 0 25 100Z', WASH) +
        path('M50 75A25 25 0 0 0 100 75Z'),
    ),
  },
  triangles: {
    name: 'Triangles',
    prompt: 'Flat triangles in an offbeat rhythm, each turned a different way',
    image: tile(
      path('M0 0H50L0 50Z') +
        path('M50 0H100V50Z', WASH) +
        path('M0 50L50 100H0Z', WASH) +
        path('M100 50V100H50Z') +
        path('M50 50L75 25L100 50Z') +
        path('M50 50L25 75L0 50Z', INK),
    ),
  },
  stripes: {
    name: 'Stripes',
    prompt: 'Blocks of stripes that change direction from one block to the next',
    image: tile(
      [0, 1, 2]
        .map(
          i =>
            path(`M${4 + i * 16} 0h9v50h-9Z`) +
            path(`M${54 + i * 16} 50h9v50h-9Z`) +
            path(`M50 ${4 + i * 16}v9h50v-9Z`, WASH) +
            path(`M0 ${54 + i * 16}v9h50v-9Z`, WASH),
        )
        .join(''),
    ),
  },
  circles: {
    name: 'Circles',
    prompt: 'Flat concentric circles, with parts of more circles at the corners',
    image: tile(turned(circle(24, WASH, 0, 0) + circle(11, WHITE, 0, 0)) + circle(42) + circle(29, WHITE) + circle(17, WASH) + circle(7)),
  },
  waves: {
    name: 'Waves',
    prompt: 'Broad flat waves running from side to side',
    image: tile(
      [0, 1, 2, 3].map(i => line(`M-25 ${12 + i * 25}Q0 ${-8 + i * 25} 25 ${12 + i * 25}T75 ${12 + i * 25}T125 ${12 + i * 25}`, 10, i % 2 ? WASH : INK)).join(''),
    ),
  },
} satisfies Record<string, Omit<Picture, 'id'>>;

/** A pattern's picture in two other colors. */
export const inColors = (image: string, ink: string, wash: string) =>
  image.replaceAll(encodeURIComponent(INK), encodeURIComponent(ink)).replaceAll(encodeURIComponent(WASH), encodeURIComponent(wash));

type PatternId = keyof typeof PATTERNS;

/** The patterns each tradition is known for, or close to them. */
const BY_TRADITION: Record<string, PatternId[]> = {
  'hispano-moresque': ['star', 'interlace', 'flower', 'lattice', 'leaves', 'quatrefoil', 'checker'],
  'ponta-de-diamante-alfama': ['diamond', 'checker', 'flower', 'leaves', 'quatrefoil', 'lattice', 'star'],
  'pombaline-bica': ['star', 'flower', 'lattice', 'quatrefoil', 'leaves', 'petals', 'checker'],
  'estampilha-camelia-lapa': ['flower', 'leaves', 'lattice', 'quatrefoil', 'star', 'petals', 'diamond'],
  'maria-keil-modernist': ['halves', 'triangles', 'circles', 'stripes', 'waves', 'petals', 'checker'],
};

/** Seven patterns for these traditions, taking turns between the two in a blend. */
export function patternsOf(styleIds: string[]): Picture[] {
  const lists = styleIds.map(id => BY_TRADITION[id] ?? []);
  const ids = Array.from({ length: 7 }, (_, i) => lists.flatMap(list => list[i] ?? [])).flat();
  return [...new Set(ids)].slice(0, 7).map(id => ({ id, ...PATTERNS[id] }));
}
