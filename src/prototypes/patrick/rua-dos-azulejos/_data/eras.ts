import { LISBON_FACADES, type FacadeSpec, type PigmentSwatch } from './azulejos';

/** One house on the street: a tradition of Portuguese tile, shown through one pattern. */
export interface EraStory {
  id: string;
  /** The tradition, in plain words. The 19th century has two houses, told apart after the comma. */
  name: string;
  /** When the tradition was made. A period, never a year: the houses are imagined and have no date of their own. */
  period: string;
  /** Where it came from, what to look for, and where you would really have seen it. */
  meaning: string;
  /** The same in one line, for a postcard. */
  inShort: string;
  /** What to notice on its house, for the tour. */
  lookFor: string;
  palette: PigmentSwatch[];
  /** Draws the pattern until the tile's photograph loads. */
  drawTile?: FacadeSpec['drawTile'];
  /** Tactile relief depth for 3D normal mapping (0..1) */
  reliefStrength: number;
  /** Base glaze roughness (lower = glossier tin glaze) */
  roughness: number;
  /** Shutter color for the 3D Lisbon limestone window */
  shutterHex: string;
  /** Limestone tint for architectural framing */
  stoneHex: string;
  /** Accent hex for minimal UI highlights */
  accentHex: string;
}

/** The palette and drawn pattern an earlier iteration made for this tradition. */
function drawn(id: string): Pick<EraStory, 'id' | 'palette' | 'drawTile'> {
  const found = LISBON_FACADES.find(f => f.id === id);
  if (!found) throw new Error(`Missing facade spec: ${id}`);
  return { id, palette: found.palette, drawTile: found.drawTile };
}

/** The six traditions, oldest first. The street runs the other way. background/tile-history.md has the history and its sources. */
export const ERAS: EraStory[] = [
  {
    id: 'hispano-moresque',
    name: 'Hispano-Moresque',
    period: 'Early 1500s',
    meaning:
      'Portugal’s first great tiles came from Seville, made with techniques passed down from Islamic Spain. Raised ridges of clay keep each glaze in its own cell. King Manuel I placed a vast order for his palace at Sintra around 1508, and they still line its rooms.',
    inShort: 'Portugal’s first great tiles came from Seville, made with techniques passed down from Islamic Spain.',
    lookFor: 'Look for the twin arches in the windows, from the same tradition.',
    palette: [
      { name: 'Copper Green', mineral: 'Copper oxide', hex: '#1f7a4d' },
      { name: 'Honey Amber', mineral: 'Iron oxide', hex: '#a8691c' },
      { name: 'Cobalt', mineral: 'Cobalt oxide', hex: '#3d63ad' },
      { name: 'Manganese', mineral: 'Manganese oxide', hex: '#2b2024' },
    ],
    reliefStrength: 0.7,
    roughness: 0.15,
    shutterHex: '#4a3326',
    stoneHex: '#ddd3bf',
    accentHex: '#1f7a4d',
  },
  {
    ...drawn('ponta-de-diamante-alfama'),
    name: 'Pattern Carpets',
    period: '1600s',
    meaning:
      'Repeating patterns covered church walls from floor to ceiling, like carpets hung in clay. This one is the diamond point, which imitates cut stone. Painters first faked its facets with light and shadow; later makers molded them in relief, as on this house.',
    inShort: 'Repeating patterns covered church walls from floor to ceiling, like carpets hung in clay.',
    lookFor: 'This house wears the diamond point, which imitates cut stone.',
    reliefStrength: 0.95,
    roughness: 0.14,
    shutterHex: '#234a3c',
    stoneHex: '#ddd3bf',
    accentHex: '#2c8462',
  },
  {
    id: 'azul-e-branco',
    name: 'Blue and White',
    period: '1690–1750',
    meaning:
      'Chinese porcelain and Dutch tiles made cobalt on white the height of fashion. Portugal’s best painters filled churches and palaces with vast blue scenes, while plainer rooms got tiles like this one: a single small drawing, and no two quite alike.',
    inShort: 'Chinese porcelain and Dutch tiles made cobalt on white the height of fashion.',
    lookFor: 'Look for the ship. Painters filled churches and palaces with blue scenes like it.',
    palette: [
      { name: 'Cobalt', mineral: 'Cobalt oxide', hex: '#2f55a0' },
      { name: 'Cobalt Wash', mineral: 'Cobalt oxide, thinned', hex: '#8ba6d1' },
      { name: 'Tin White', mineral: 'Tin oxide', hex: '#eaf0ef' },
    ],
    reliefStrength: 0.2,
    roughness: 0.14,
    shutterHex: '#e6e3da',
    stoneHex: '#e3dac7',
    accentHex: '#2f55a0',
  },
  {
    ...drawn('pombaline-bica'),
    name: 'Pombaline',
    period: '1755–1800',
    meaning:
      'The 1755 earthquake destroyed much of Lisbon, and the rebuilding called for tiles in huge numbers, fast. Simple patterns that repeat in any direction were the answer. They’re named for the Marquis of Pombal, who led the work.',
    inShort: 'After the 1755 earthquake, simple patterns that repeat in any direction helped Lisbon rebuild fast.',
    lookFor: 'Look for the star at the center of every tile.',
    reliefStrength: 0.32,
    roughness: 0.17,
    shutterHex: '#22477d',
    stoneHex: '#e3dac7',
    accentHex: '#26539b',
  },
  {
    ...drawn('estampilha-camelia-lapa'),
    name: 'Facade Tiles, Stenciled',
    period: '1840–1910',
    meaning:
      'This is when tiles took over the streets. From the mid-1800s, whole house fronts were covered in them, and factories kept up by brushing glaze through cut paper stencils. Look for the crisp edges and small gaps the stencil leaves.',
    inShort: 'Factories brushed glaze through cut paper stencils, and whole house fronts were covered in tile.',
    lookFor: 'Look for the crisp edges the stencil leaves.',
    reliefStrength: 0.28,
    roughness: 0.16,
    shutterHex: '#5c2c2c',
    stoneHex: '#e5ddd0',
    accentHex: '#2b548f',
  },
  {
    ...drawn('viuva-lamego-intendente'),
    name: 'Facade Tiles, Painted',
    period: '1840–1910',
    meaning:
      'Not every facade was stenciled. Some were painted by hand, with garlands and figures in full color. Viúva Lamego, a Lisbon pottery founded in 1849, covered its own building this way. You can still see it in Largo do Intendente.',
    inShort: 'Some house fronts were painted by hand instead, with garlands and figures in full color.',
    lookFor: 'Look for the garlands strung between the windows.',
    reliefStrength: 0.42,
    roughness: 0.15,
    shutterHex: '#1f4e52',
    stoneHex: '#e2d7c2',
    accentHex: '#c88d2c',
  },
  {
    ...drawn('maria-keil-modernist'),
    name: 'Modernist',
    period: '1950s–1970s',
    meaning:
      'By the 1950s tiles seemed old-fashioned. Then Maria Keil filled Lisbon’s first Metro stations with bold, abstract ones, and artists put tile back into public space. This house borrows the flat shapes and offbeat rhythm of that time.',
    inShort: 'In the 1950s, Maria Keil’s bold, abstract tiles for Lisbon’s Metro brought the craft back into public space.',
    lookFor: 'Look for the quarter circles, turned a different way each time.',
    reliefStrength: 0.16,
    roughness: 0.28,
    shutterHex: '#334252',
    stoneHex: '#dcd8cf',
    accentHex: '#2b709c',
  },
];

export interface SunPreset {
  id: 'day' | 'golden' | 'dusk' | 'night';
  label: string;
  timeLabel: string;
  /** Direction TO the sun (will be normalized in shader) */
  sunDir: [number, number, number];
  /** Warmth RGB of direct sunlight */
  sunColor: [number, number, number];
  /** Intensity multiplier */
  sunIntensity: number;
  /** Sky zenith RGB */
  skyTop: [number, number, number];
  /** Horizon RGB */
  skyHorizon: [number, number, number];
  /** Ambient hemisphere bounce RGB */
  ambientColor: [number, number, number];
}

export const SUN_PRESETS: SunPreset[] = [
  {
    id: 'day',
    label: 'Daylight',
    timeLabel: '13:15 · Clear Light',
    sunDir: [0.22, 0.78, 0.58],
    sunColor: [1.0, 0.98, 0.93],
    sunIntensity: 1.22,
    skyTop: [0.24, 0.53, 0.84],
    skyHorizon: [0.76, 0.87, 0.95],
    ambientColor: [0.58, 0.66, 0.78],
  },
  {
    id: 'golden',
    label: 'Golden Hour',
    timeLabel: '18:40 · Lisbon Gold',
    sunDir: [0.78, 0.34, 0.52],
    sunColor: [1.0, 0.78, 0.48],
    sunIntensity: 1.28,
    skyTop: [0.17, 0.3, 0.54],
    skyHorizon: [0.94, 0.63, 0.42],
    ambientColor: [0.56, 0.48, 0.52],
  },
  {
    id: 'dusk',
    label: 'Blue Hour',
    timeLabel: '20:30 · Streetlamp Glow',
    sunDir: [-0.52, 0.32, 0.79],
    sunColor: [0.96, 0.66, 0.34],
    sunIntensity: 0.44,
    skyTop: [0.04, 0.08, 0.18],
    skyHorizon: [0.16, 0.22, 0.38],
    ambientColor: [0.18, 0.26, 0.44],
  },
  {
    id: 'night',
    label: 'After Dark',
    timeLabel: '23:00 · Windows Lit',
    sunDir: [-0.52, 0.32, 0.79],
    sunColor: [1.0, 0.64, 0.3],
    sunIntensity: 0.4,
    skyTop: [0.01, 0.02, 0.05],
    skyHorizon: [0.07, 0.07, 0.11],
    ambientColor: [0.13, 0.16, 0.26],
  },
];

export interface MineralGlaze {
  id: string;
  name: string;
  formula: string;
  /** Fired glossy hex */
  firedHex: string;
  /** Raw unfired chalky bisque-stage hex */
  rawHex: string;
}

export const MINERAL_GLAZES: MineralGlaze[] = [
  { id: 'cobalt', name: 'Cobalt Blue', formula: 'CoO', firedHex: '#1b4791', rawHex: '#5c6b82' },
  { id: 'deep-cobalt', name: 'Midnight Cobalt', formula: 'CoO·SiO₂', firedHex: '#102958', rawHex: '#434b5c' },
  { id: 'emerald', name: 'Copper Emerald', formula: 'CuO', firedHex: '#1d6e52', rawHex: '#5b7369' },
  { id: 'ochre', name: 'Antimony Ochre', formula: 'Sb₂O₃', firedHex: '#d29327', rawHex: '#b8a072' },
  { id: 'manganese', name: 'Manganese Umber', formula: 'MnO₂', firedHex: '#4b3629', rawHex: '#6c6058' },
  { id: 'terracotta', name: 'Iron Oxide Red', formula: 'Fe₂O₃', firedHex: '#a3442a', rawHex: '#9c7264' },
  { id: 'tin-white', name: 'Tin White', formula: 'SnO₂', firedHex: '#f4efe2', rawHex: '#ded7c8' },
];
