import { partsOf, rowsOf, WIDE, type Mark } from './parts';

const PITCH = 7;

/** A mark by itself, in the color of what it's in. */
export function PixelLetter({ mark, rows = rowsOf(mark.letter), label, className = '' }: { mark: Mark; /** How many rows to leave room for, so letters beside each other are one size. */ rows?: 2 | 3; label?: string; className?: string }) {
  const middle = (rowsOf(mark.letter) - 1) / 2;
  const [x, y] = [PITCH / 2 - WIDE / 2, middle * PITCH];
  return (
    <svg viewBox={`-2 -2 16 ${rows * PITCH + 2}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} fill="currentColor" className={`overflow-visible ${className}`}>
      {partsOf(mark).map((p, i) => <path key={i} transform={`translate(${p.col * PITCH + x + WIDE / 2} ${p.row * PITCH + y}) scale(${WIDE})`} d={p.shape ? `M${p.shape.map(pt => pt.map(n => +n.toFixed(4)).join(' ')).join('L')}Z` : 'M0 0h1v1H0Z'} />)}
    </svg>
  );
}
