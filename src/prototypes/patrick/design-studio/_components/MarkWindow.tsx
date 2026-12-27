import { CURSOR } from '@/systems/uads/components/mark';
import { PatternArt, type PatternVisual } from '@/systems/uads/components/pattern-engine';

// Design Studio's mark, large, as four windows onto one drawing by Pattern Engine: the thread the product page opens with. In the
// mark's own units, it's 13.5 wide from the cursor's tail to the far pixel's edge.
const UNITS = 13.5;
const PIXELS = [[1.5, 0], [8.5, 0], [8.5, 7]];
const outline = `${PIXELS.map(([x, y]) => `M${x} ${y}h5v5h-5Z`).join('')}M7 6.5${CURSOR.slice('M0 0'.length).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+x + 7} ${+y + 6.5}`)}`;
const scaled = (size: number) => outline.replace(/-?[\d.]+/g, n => String(+((+n * size) / UNITS).toFixed(2)));

export function MarkWindow({ size, art, ground, ink, zoom = 1.5, className = '' }: {
  size: number;
  art: Pick<PatternVisual, 'pattern' | 'seed' | 'settings'>;
  /** What the mark is made of, and the thread drawn on it. */
  ground: string;
  ink: string;
  /** How much wider than the mark the drawing is, so it runs through every part. */
  zoom?: number;
  className?: string;
}) {
  const colors = { bg: ground, ink };
  return (
    <div role="img" aria-label="Design Studio" className={`relative shrink-0 ${className}`} style={{ width: size, height: size, background: ground, clipPath: `path('${scaled(size)}')` }}>
      <div className="absolute" style={{ inset: `${(1 - zoom) * 50}%` }}><PatternArt visual={art} colors={{ light: colors, dark: colors }} motion={false} pointer={false} /></div>
    </div>
  );
}
