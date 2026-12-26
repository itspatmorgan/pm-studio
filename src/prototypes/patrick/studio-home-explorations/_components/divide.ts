// A sheet divided around a part that's held for the page's own words. The same seed always gives the same drawing.

export type Rect = { x: number; y: number; w: number; h: number };
type Cell = Rect & { fill: string };

export const seedOf = (day: Date) => day.getFullYear() * 10000 + (day.getMonth() + 1) * 100 + day.getDate();

function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FILLS = ['none', 'none', 'none', 'none', 'url(#hatch-45)', 'url(#hatch-0)', 'url(#hatch-90)', 'currentColor'];
const LEAST = 28;

export function divide(sheet: { w: number; h: number }, held: Rect, seed: number, count: number): Cell[] {
  const next = random(seed);
  const [right, foot] = [held.x + held.w, held.y + held.h];
  // The four parts around what's held, meeting it edge to edge.
  const cells: Rect[] = [
    { x: 0, y: 0, w: right, h: held.y },
    { x: right, y: 0, w: sheet.w - right, h: sheet.h },
    { x: 0, y: held.y, w: held.x, h: sheet.h - held.y },
    { x: held.x, y: foot, w: held.w, h: sheet.h - foot },
  ].filter(r => r.w > 0 && r.h > 0);
  for (let tries = 0; cells.length < count && tries < count * 8; tries++) {
    // The largest most of the time, so sizes stay mixed and nothing is left empty.
    cells.sort((a, b) => b.w * b.h - a.w * a.h);
    const i = next() < 0.7 ? 0 : Math.floor(next() * cells.length);
    const r = cells[i]!;
    const across = next() < r.w / (r.w + r.h);
    const long = across ? r.w : r.h;
    if (long < LEAST * 2.4) continue;
    const cut = Math.round(long * (0.28 + next() * 0.44));
    cells.splice(i, 1, across ? { ...r, w: cut } : { ...r, h: cut }, across ? { ...r, x: r.x + cut, w: r.w - cut } : { ...r, y: r.y + cut, h: r.h - cut });
  }
  return cells
    .sort((a, b) => a.x - b.x)
    .map(c => {
      const fill = FILLS[Math.floor(next() * FILLS.length)]!;
      // Black only in small amounts.
      return { ...c, fill: fill === 'currentColor' && c.w * c.h > 14000 ? 'none' : fill };
    });
}
