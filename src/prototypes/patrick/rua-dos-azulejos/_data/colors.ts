// The glazes you can choose for a house, and names for any other color, which the model follows better than a code.

export type Glaze = { name: string; hex: string };

export const MOST_COLORS = 4;

export const GLAZES: Glaze[] = [
  { name: 'Cobalt', hex: '#1f4e9e' },
  { name: 'Sky', hex: '#7fb2dc' },
  { name: 'Turquoise', hex: '#1c9a9c' },
  { name: 'Green', hex: '#1f7a4d' },
  { name: 'Olive', hex: '#7c8440' },
  { name: 'Yellow', hex: '#f0bf2f' },
  { name: 'Ochre', hex: '#c98a24' },
  { name: 'Orange', hex: '#e07b39' },
  { name: 'Terracotta', hex: '#a94a2c' },
  { name: 'Red', hex: '#b3262e' },
  { name: 'Pink', hex: '#e59aa6' },
  { name: 'Lilac', hex: '#9a86c4' },
  { name: 'Plum', hex: '#5c2a4d' },
  { name: 'Black', hex: '#23252b' },
];

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

// Where each hue ends, in degrees around the color wheel.
const HUES: [number, string][] = [
  [15, 'red'],
  [45, 'orange'],
  [68, 'yellow'],
  [160, 'green'],
  [195, 'turquoise'],
  [255, 'blue'],
  [290, 'purple'],
  [345, 'pink'],
  [361, 'red'],
];

/** A color in words: a glaze's own name, or a plain description such as "pale green". */
export function colorName(hex: string): string {
  const glaze = GLAZES.find(one => one.hex === hex.toLowerCase());
  if (glaze) return glaze.name.toLowerCase();
  const [r, g, b] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  const light = (high + low) / 2;
  const spread = high - low;
  if (light < 0.1) return 'black';
  if (light > 0.94) return 'white';
  const shade = light < 0.32 ? 'deep ' : light > 0.7 ? 'pale ' : '';
  if (spread < 0.08) return `${shade}gray`;
  const sector = high === r ? ((g - b) / spread + 6) % 6 : high === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  const hue = sector * 60;
  if (hue >= 10 && hue < 50 && light < 0.42) return light < 0.2 ? 'dark brown' : 'brown';
  return shade + HUES.find(([end]) => hue < end)![1];
}

/** A list as a person would say it: "cobalt, yellow and red". */
export const inWords = (names: string[]) =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
