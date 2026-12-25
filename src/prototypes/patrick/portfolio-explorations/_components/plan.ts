import { drawings, stills } from './experiments';
import { epigraph, featured } from './content';
import { projects } from './projects';
import { social } from '@/systems/website/components/site-shell';
import { RUA } from './rua';
import { STUDIO } from './book';
import type { Info } from './table';
import film from '../hosted-media/rua.mp4';
import filmStill from '../hosted-media/rua.jpg';
import studioFilm from '../hosted-media/studio.mp4';
import studioStill from '../hosted-media/studio.jpg';
import tile1500 from '../hosted-media/rua/tile-1500.jpg';
import tile1755 from '../hosted-media/rua/tile-1755.jpg';
import tile1880 from '../hosted-media/rua/tile-1880.jpg';
import tile1640 from '../hosted-media/rua/tile-1640.jpg';

// The building's plan, in meters: three rows of rooms, each with its work on the north wall, where the sun reaches it. Doors
// between neighbors line up, so you can walk a whole row in one straight line. x runs east, z runs south, y is up.

const SITE = 'https://itspatmorgan.com';
const walls = import.meta.glob<string>('../hosted-media/walls/*.webp', { eager: true, import: 'default', query: '?url' });
const wall = (name: string) => walls[`../hosted-media/walls/${name}.webp`];

/** Something on a room's north wall: `x` and `y` are its middle, from the room's middle and from the floor. */
export type Hung = { x: number; y: number; w: number; h: number; src?: string; film?: string; words?: { title: string; says?: string }; tiles?: number; /** Lettered on the floor, at this size in meters. */ flat?: number; lean?: boolean; bare?: boolean; name?: string; href?: string };
export type Room = { id: string; name: string; x: number; z: number; w: number; d: number; high: number; info: Info; hung: Hung[]; span: number };
export type Box = { x: number; y: number; z: number; w: number; h: number; d: number };

export const THICK = 0.3;
export const DOOR = [4.4, 8.4] as const;

const work = (slug: string, x: number, w: number, scenes: [string, string][]): Room => {
  const p = projects.find(q => q.slug === slug)!;
  return {
    id: slug,
    name: p.name,
    x,
    z: -15,
    w,
    d: 10,
    high: 3.7,
    span: 9.4,
    info: { title: p.name, says: p.says, go: { label: 'Case study', href: `${SITE}/work/${slug}` } },
    hung: [
      { x: -3.35, y: 1.95, w: 2.3, h: 1.84, words: { title: p.name, says: p.says } },
      { x: 0.2, y: 1.85, w: 4.1, h: 2.31, src: wall(`${slug}-card`), name: p.name },
      ...scenes.map(([file, name], i) => ({ x: 3.5, y: 2.57 - i * 1.5, w: 1.85, h: 1.39, src: wall(`${slug}-${file}`), name })),
    ],
  };
};

export const rooms: Room[] = [
  work('sublime-agents', -21, 11, [['job', 'It writes rules people can read and change'], ['limits', 'The team decides what it does alone']]),
  work('design-studio', -10, 10, [['growth', 'The whole product team designs in one place'], ['scope', 'No one can break anyone else’s work']]),
  work('query-language', 0, 10, [['builder', 'Every control maps to the language'], ['today', 'Today, I’d start with natural language']]),
  work('expansion', 10, 11, [['rules', 'Customers were bending the firewall'], ['dashboards', 'Dashboards show the defense working']]),
  {
    id: 'studio',
    name: 'Design Studio',
    x: -21,
    z: -5,
    w: 16,
    d: 11,
    high: 5,
    span: 13.4,
    info: { title: 'Design Studio', says: 'An open-source studio for prototyping, with every part of the work in one place.', go: { label: 'Explore', href: `${SITE}/design-studio` } },
    hung: [
      { x: -5.05, y: 2.4, w: 2.5, h: 2, words: { title: 'Design Studio', says: 'An open-source studio for prototyping, with every part of the work in one place.' } },
      { x: -1.1, y: 2.35, w: 4.7, h: 3.59, src: wall('studio-plate'), name: 'Every part, on one plate' },
      { x: 4.3, y: 2.35, w: 5.2, h: 3.25, src: studioStill, film: studioFilm, name: 'In use' },
    ],
  },
  {
    id: 'rua',
    name: 'Rua dos Azulejos',
    x: -5,
    z: -5,
    w: 13,
    d: 11,
    high: 5,
    span: 11.6,
    info: { title: 'Rua dos Azulejos', says: 'An interactive street in Lisbon. Walk it as the light and weather follow the real city, and make tiles for its walls.', go: { label: 'Visit', href: `${RUA}/k7m4p9r2v5w8x3z6` } },
    hung: [
      { x: 0.7, y: 0.5, w: 11.3, h: 1, src: tile1755, tiles: 0.5, bare: true },
      { x: -3.65, y: 3.05, w: 2.4, h: 1.92, words: { title: 'Rua dos Azulejos', says: 'An interactive street in Lisbon. Its light and weather follow the real city.' } },
      { x: 0.5, y: 2.85, w: 5.2, h: 3.25, src: filmStill, film, name: 'The street' },
      ...[tile1500, tile1640, tile1880].map((src, i) => ({ x: 4.5, y: 3.98 - i * 1.13, w: 1, h: 1, src, name: ['Hispano-Moresque', 'Pattern carpet', 'Facade tile'][i] })),
    ],
  },
  {
    id: 'patterns',
    name: 'Pattern Engine',
    x: 8,
    z: -5,
    w: 13,
    d: 11,
    high: 4.2,
    span: 11.2,
    info: { title: 'Pattern Engine', says: 'A generative art engine I designed and built. It draws an original piece for every essay on my site.', go: { label: 'Open it', href: `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx` } },
    hung: [
      { x: -3.5, y: 2.2, w: 2.4, h: 1.92, words: { title: 'Pattern Engine', says: 'A generative art engine I designed and built.' } },
      ...drawings.map((p, i) => ({ x: -1.1 + (i % 4) * 1.95, y: i < 4 ? 3 : 1.15, w: 1.65, h: 1.65, src: stills[`../hosted-media/patterns/${p.pattern}-light.webp`], name: p.name })),
    ],
  },
  {
    id: 'court',
    name: 'About',
    x: -21,
    z: 6,
    w: 14,
    d: 10,
    high: 3.7,
    span: 8,
    info: { title: 'Patrick Morgan', says: 'I design AI agents that stop email attacks, and I build my own tools and products from start to finish.', go: { label: 'About me', href: `${SITE}/about` } },
    hung: [
      { x: 1.6, y: 1.85, w: 2.16, h: 2.7, src: wall('portrait'), name: 'Patrick Morgan' },
      { x: -1.6, y: 1.85, w: 3.6, h: 2.2, words: { title: 'I’m a designer who builds', says: 'I design AI agents that stop email attacks, and I build my own tools and products.' } },
      { x: -0.4, y: 2.5, w: 7, h: 2.9, words: { title: epigraph.english }, flat: 0.9, lean: true },
    ],
  },
  {
    id: 'mark',
    name: 'Pixel Mark',
    x: -7,
    z: 6,
    w: 9,
    d: 10,
    high: 3.7,
    span: 7,
    info: { title: 'Pixel Mark', says: 'An identity I designed from four pixels: the letter P in braille. Personal but not literal, and made to move.', go: { label: 'See it', href: `${SITE}/lab/pixel-mark` } },
    hung: [{ x: -1.7, y: 1.9, w: 2.3, h: 1.84, words: { title: 'Pixel Mark', says: 'Four pixels: the letter P in braille.' } }],
  },
  {
    id: 'writing',
    name: 'Unknown Arts',
    x: 2,
    z: 6,
    w: 19,
    d: 10,
    high: 3.9,
    span: 10.8,
    info: { title: 'Unknown Arts', says: 'My newsletter on design, craft and AI, for 7,700+ readers.', go: { label: 'Subscribe', href: social.newsletter, out: true } },
    hung: [
      { x: -4.2, y: 2, w: 2.4, h: 1.92, words: { title: 'Unknown Arts', says: 'My newsletter on design, craft and AI, for 7,700+ readers.' } },
      ...featured.map((e, i) => ({ x: -1.5 + (i % 4) * 1.95, y: i < 4 ? 2.82 : 1.02, w: 1.6, h: 1.6, src: wall(`essay-${e.slug}`), name: e.title, href: `${SITE}/writing/${e.slug}` })),
    ],
  },
];

// Every room's name is lettered on its floor, as on a plan.
for (const r of rooms) {
  if (r.id === 'court') continue;
  const size = r.w > 12 ? 1.35 : r.w > 9 ? 1.05 : 1;
  const w = r.w - 3.6;
  r.hung.push({ x: 1.3, y: 1.3 + size * 1.07, w: r.id === 'mark' ? 3.4 : w, h: size * 2.15, flat: size, words: { title: r.name } });
}
rooms.find(r => r.id === 'mark')!.hung.at(-1)!.x = 2.3;

/** Where the paper trees stand, and how big they are. */
export const trees: [number, number, number][] = [[-24, 12, 1.5], [-23.2, 17.2, 1.1], [-3.5, 18.6, 1.3], [1.2, 19.4, 1.7], [5.4, 18.4, 1.1], [13, 19.2, 1.5], [17.4, 18.4, 1.1], [24, 14.6, 1.3], [-12, -17.6, 1.5], [3, -18, 1.3], [12, -17.4, 1.1]];

const across = (a: Room, b: Room) => a.z === b.z;
/** The rooms on either side in the same row, which you walk to through a door. */
export const isNext = (a?: Room, b?: Room) => !!a && !!b && across(a, b) && (Math.abs(a.x + a.w - b.x) < 0.01 || Math.abs(b.x + b.w - a.x) < 0.01);

/** Every wall, block, step and column. */
export function build(): Box[] {
  const out: Box[] = [];
  const t = THICK;
  for (const r of rooms) {
    // North wall, with a way through to the room behind at its west end. The outer wall has none.
    const gap = r.z > -15 ? 1.5 : 0;
    const high = Math.max(r.high, ...rooms.filter(o => Math.abs(o.z + o.d - r.z) < 0.01 && o.x < r.x + r.w && o.x + o.w > r.x).map(o => o.high));
    if (gap) out.push({ x: r.x, y: 2.6, z: r.z - t / 2, w: gap, h: high - 2.6, d: t });
    out.push({ x: r.x + gap, y: 0, z: r.z - t / 2, w: r.w - gap, h: high, d: t });
    const west = rooms.find(o => across(o, r) && Math.abs(o.x + o.w - r.x) < 0.01);
    const top = Math.max(r.high, west?.high ?? 0);
    if (west) {
      out.push({ x: r.x - t / 2, y: 0, z: r.z + t / 2, w: t, h: top, d: DOOR[0] - t / 2 });
      out.push({ x: r.x - t / 2, y: 3, z: r.z + DOOR[0], w: t, h: top - 3, d: DOOR[1] - DOOR[0] });
      out.push({ x: r.x - t / 2, y: 0, z: r.z + DOOR[1], w: t, h: top, d: r.d - DOOR[1] - t / 2 });
    } else out.push({ x: r.x - t / 2, y: 0, z: r.z + t / 2, w: t, h: r.high, d: r.d - t });
    if (r.x + r.w > 20.9) out.push({ x: r.x + r.w - t / 2, y: 0, z: r.z + t / 2, w: t, h: r.high, d: r.d - t });
    if (r.z === 6 && r.id !== 'court') out.push({ x: r.x, y: 0, z: r.z + r.d - t / 2, w: r.w, h: r.high, d: t });
  }
  // The court is open to the south, behind a row of columns.
  for (let i = 0; i < 7; i++) out.push({ x: -20.9 + i * 2.2, y: 0, z: 15.6, w: 0.4, h: 3.3, d: 0.4 });
  out.push({ x: -21.1, y: 3.3, z: 15.5, w: 14.2, h: 0.4, d: 0.6 });
  for (let i = 0; i < 4; i++) out.push({ x: -19 + i * 0.35, y: 0, z: 17 + (3 - i) * 0 + i * 0, w: 10 - i * 0.7, h: 0.16, d: 1.6 - i * 0.4 });
  // The mark: four raised dots of braille, as blocks on the floor and in relief on the wall.
  for (const [c, r] of [[0, 0], [0, 1], [0, 2], [1, 0]]) out.push({ x: 0.2 + c * 0.98 - 0.35, y: 2.5 - r * 0.98 + 0.05, z: 6 + t / 2, w: 0.7, h: 0.7, d: 0.35 });
  for (const [c, r] of [[0, 0], [0, 1], [0, 2], [1, 0]]) out.push({ x: -4.6 + c * 1.5, y: 0, z: 9.2 + r * 1.5, w: 1.07, h: 0.45, d: 1.07 });
  // The cells of the drawing that hold nothing are solid: they become blocks along the east side.
  out.push({ x: 21.6, y: 0, z: -15, w: 3.6, h: 8.2, d: 4.2 }, { x: 21.6, y: 0, z: -10.2, w: 3.6, h: 2.2, d: 6 }, { x: 21.6, y: 0, z: -3.6, w: 1.6, h: 4.6, d: 5 }, { x: 23.6, y: 0, z: -3.6, w: 1.6, h: 1.2, d: 5 }, { x: 21.6, y: 0, z: 2, w: 3.6, h: 3, d: 3.4 });
  for (let i = 0; i < 8; i++) out.push({ x: 21.6, y: 0, z: 6 + i * 0.8, w: 3.6, h: 0.35 * (8 - i), d: 0.8 });
  out.push({ x: -25.2, y: 0, z: -15, w: 3.6, h: 1.4, d: 8 }, { x: -25.2, y: 0, z: -6.4, w: 3.6, h: 5.8, d: 3 }, { x: -25.2, y: 0, z: -2.8, w: 3.6, h: 0.5, d: 9 });
  return out.filter(b => b.h > 0.01 && b.d > 0.01);
}
