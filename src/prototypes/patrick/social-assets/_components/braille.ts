import type { Draw } from './drawing';

// His mark is a P in braille and Design Studio's is a D, so this is the rest of the alphabet: his name and the two things he makes, in the
// same pixels. The places left empty are the site's dot grid.

const DOTS: Record<string, string> = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356' };
const ROWS = ['patrick morgan', 'design studio', 'unknown arts'];

export const braille: Draw = (ctx, w, h, sheet) => {
  // Three across for a letter, with the space after it, and four down for a line.
  const long = Math.max(...ROWS.map(r => r.length)) * 3 - 1;
  const p = Math.min(h / 12, (w * 0.82) / long);
  const pixel = p * 0.74;
  const across = Math.ceil(w / p) + 1;
  const from = w - p * (long + 1.5);
  // The three lines are 11 pixels from top to bottom, and the grid runs on past them.
  const top = (h - p * 11) / 2;
  const lit = new Set<string>();
  ROWS.forEach((row, r) => [...row].forEach((letter, i) => {
    for (const d of DOTS[letter] ?? '') lit.add(`${i * 3 + (Number(d) > 3 ? 1 : 0)},${r * 4 + ((Number(d) - 1) % 3)}`);
  }));
  for (let y = -3; y < 14; y++)
    for (let x = -across; x < across; x++) {
      const [cx, cy] = [from + (x + 0.5) * p, top + (y + 0.5) * p];
      if (cx < -p || cx > w + p) continue;
      if (lit.has(`${x},${y}`)) {
        // His own mark in full ink, and the rest a step back from it.
        const mark = y < 3 && x < 2;
        ctx.fillStyle = mark ? sheet.words : sheet.dark ? sheet.stock : sheet.line;
        ctx.fillRect(cx - pixel / 2, cy - pixel / 2, pixel, pixel);
      } else {
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = sheet.line;
        ctx.beginPath();
        ctx.arc(cx, cy, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
};
