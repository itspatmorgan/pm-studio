import { LISBON_FACADES, type FacadeSpec } from '../_data/azulejos';

export interface EraStory {
  id: string;
  facade: FacadeSpec;
  century: string;
  yearLabel: string;
  title: string;
  subtitle: string;
  place: string;
  /** Short poetic explanation of what the pattern means & why it was created */
  meaning: string;
  /** How the repeating module works mathematically */
  symmetryNote: string;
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

function requireFacade(id: string): FacadeSpec {
  const found = LISBON_FACADES.find(f => f.id === id);
  if (!found) throw new Error(`Missing facade spec: ${id}`);
  return found;
}

/**
 * Chronological Lisbon azulejo eras — ordered across four centuries so scrubbing
 * the timeline lets visitors watch ceramic craft evolve across the living 3D wall.
 */
export const ERAS: EraStory[] = [
  {
    id: 'ponta-de-diamante-alfama',
    facade: requireFacade('ponta-de-diamante-alfama'),
    century: 'XVII',
    yearLabel: '1640',
    title: 'Ponta de Diamante',
    subtitle: 'Faceted Emerald Relief',
    place: 'Alfama · Beco do Espírito Santo',
    meaning:
      'Molded like cut Venetian diamond stone, these beveled tiles turned humble Lisbon plaster into jeweled palace walls. Every pyramid catches raking Atlantic light from four angles at once, shifting color as the sun crosses the Tagus.',
    symmetryNote: '1×1 four-way pyramid relief · diagonal corner bosses lock into diamonds where four tiles meet.',
    reliefStrength: 0.95,
    roughness: 0.14,
    shutterHex: '#234a3c',
    stoneHex: '#ddd3bf',
    accentHex: '#2c8462',
  },
  {
    id: 'pombaline-bica',
    facade: requireFacade('pombaline-bica'),
    century: 'XVIII',
    yearLabel: '1755',
    title: 'Padrão Pombalino',
    subtitle: 'Earthquake Reconstruction Star',
    place: 'Bica · Rua da Bica de Duarte Belo',
    meaning:
      'Born after the catastrophic 1755 earthquake, Pombaline workshops invented rational, modular patterns that masons could lay rapidly in any orientation. Four tiles join at their corners to bloom into an eight-pointed compass star.',
    symmetryNote: '2×2 rotational carpet (tapete) · corner quadrants interlock into cobalt medallions across the facade.',
    reliefStrength: 0.32,
    roughness: 0.17,
    shutterHex: '#22477d',
    stoneHex: '#e3dac7',
    accentHex: '#26539b',
  },
  {
    id: 'estampilha-camelia-lapa',
    facade: requireFacade('estampilha-camelia-lapa'),
    century: 'XIX',
    yearLabel: '1880',
    title: 'Estampilha Camélia',
    subtitle: 'Oiled-Paper Stencil Botanicals',
    place: 'Lapa · Rua de São Bernardo',
    meaning:
      'As Lisbon expanded into bourgeois residential avenues, oiled-paper stencils brought ceramic beauty to ordinary apartment facades. Returning emigrants from Brazil favored crisp floral rosettes that kept buildings cool and rain-proof.',
    symmetryNote: '2×2 mirrored botanical lattice · alternating petal diagonals weave a continuous woven trellis.',
    reliefStrength: 0.28,
    roughness: 0.16,
    shutterHex: '#5c2c2c',
    stoneHex: '#e5ddd0',
    accentHex: '#2b548f',
  },
  {
    id: 'viuva-lamego-intendente',
    facade: requireFacade('viuva-lamego-intendente'),
    century: 'XIX',
    yearLabel: '1895',
    title: 'Viúva Lamego',
    subtitle: 'Polychrome Leaf & Garland',
    place: 'Intendente · Largo do Intendente',
    meaning:
      'Inspired by the exuberant polychrome facades of Lisbon’s oldest surviving ceramic factory, golden antimony ochre and cobalt vines frame sunlit medallions — celebrating the city’s return to joyful color after a century of blue-and-white.',
    symmetryNote: '2×2 medallion carpet · ochre corner scrolls bloom into shared floral frames across tile seams.',
    reliefStrength: 0.42,
    roughness: 0.15,
    shutterHex: '#1f4e52',
    stoneHex: '#e2d7c2',
    accentHex: '#c88d2c',
  },
  {
    id: 'maria-keil-modernist',
    facade: requireFacade('maria-keil-modernist'),
    century: 'XX',
    yearLabel: '1960',
    title: 'Modernista',
    subtitle: 'Maria Keil Geometric Rhythm',
    place: 'Avenida Infante Santo',
    meaning:
      'In the 1950s and 60s, artist Maria Keil rescued the azulejo from nostalgia, stripping away ornament for bold satin geometry across Lisbon’s new Metro stations and modernist viaducts — proving ancient clay belonged to modern public space.',
    symmetryNote: '2×2 asymmetric geometric rhythm · split half-discs and diagonals create syncopated visual movement.',
    reliefStrength: 0.16,
    roughness: 0.28,
    shutterHex: '#334252',
    stoneHex: '#dcd8cf',
    accentHex: '#2b709c',
  },
];

export interface SunPreset {
  id: 'dawn' | 'noon' | 'golden' | 'dusk';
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
    id: 'dawn',
    label: 'Dawn',
    timeLabel: '07:20 · Tagus Mist',
    sunDir: [-0.72, 0.38, 0.58],
    sunColor: [1.0, 0.84, 0.72],
    sunIntensity: 1.05,
    skyTop: [0.36, 0.48, 0.68],
    skyHorizon: [0.95, 0.77, 0.66],
    ambientColor: [0.52, 0.54, 0.66],
  },
  {
    id: 'noon',
    label: 'Atlantic Noon',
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
