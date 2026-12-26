import type { CSSProperties } from 'react';
import styles from './mark.module.css';

// The four-pixel mark, a P in braille, as line work: a hairline tile with square corners and no fill. It pulses under the pointer.
// Without its frame it sits in a square the page already draws, such as the one in the running head.

export function Mark({ className = '', framed = true }: { className?: string; framed?: boolean }) {
  return (
    <svg viewBox="0 0 28 28" role="img" aria-label="Patrick Morgan" className={`${styles.mark} ${className}`}>
      {framed && <rect x="0.5" y="0.5" width="27" height="27" fill="none" stroke="color-mix(in oklab, currentColor 28%, transparent)" vectorEffect="non-scaling-stroke" />}
      {[[8, 4.5], [15, 4.5], [8, 11.5], [8, 18.5]].map(([x, y], i) => (
        <rect key={i} className={styles.pixel} x={x} y={y} width="5" height="5" style={{ '--after': `${i * 110}ms` } as CSSProperties} />
      ))}
    </svg>
  );
}

/** The cursor, with its tip at 0, 0, in units a pixel is five of. It points up and to the right, and every corner is on a half unit. */
export const CURSOR = 'M0 0L-7 2L-3.5 3.5L-2 7Z';

/** Design Studio's mark, a D in braille made from the same pixels, with a cursor in the place braille leaves empty. Under the pointer
    the cursor clicks, and the pixels answer in the pulse the four-pixel mark has. */
export function StudioMark({ className = '', label = 'Design Studio' }: { className?: string; /** Empty where the name is beside it, or on what it's in. */ label?: string }) {
  return (
    <svg viewBox="0 0 28 28" role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} className={`${styles.mark} ${className}`}>
      {[[8.75, 7.25], [15.75, 7.25], [15.75, 14.25]].map(([x, y], i) => (
        <rect key={i} className={styles.pixel} x={x} y={y} width="5" height="5" style={{ '--after': `${150 + i * 110}ms` } as CSSProperties} />
      ))}
      <g transform="translate(14.25 13.75)"><path className={styles.cursor} d={CURSOR} /></g>
    </svg>
  );
}
