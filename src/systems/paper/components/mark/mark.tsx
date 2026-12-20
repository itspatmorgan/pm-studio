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
