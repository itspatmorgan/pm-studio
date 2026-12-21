// The light over the street at an hour of the day, in Lisbon.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const rise = (h: number, a: number, b: number) => clamp((h - a) / (b - a));
/** How much of each light there is at an hour. Each is laid over the one before. */
export function lightAt(h: number) {
  const gold = Math.max(rise(h, 6.2, 7) * (1 - rise(h, 8, 9.2)), rise(h, 16.6, 18) * (1 - rise(h, 19.4, 20)));
  const blue = Math.max(rise(h, 5, 5.8) * (1 - rise(h, 6.2, 7.2)), rise(h, 18.9, 19.7) * (1 - rise(h, 23, 24)));
  const dark = Math.max(1 - rise(h, 4.8, 6), rise(h, 20, 21.4));
  return { gold, blue, dark };
}
export const skyAt = (h: number) => {
  const l = lightAt(h);
  return l.dark > 0.5 ? 'the lamps are on' : l.blue > 0.5 ? 'the sky turns blue' : l.gold > 0.5 ? 'the light turns gold' : 'the sun is up';
};
export const clock = (h: number) => `${Math.floor(h) % 24}:${String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0')}`;
