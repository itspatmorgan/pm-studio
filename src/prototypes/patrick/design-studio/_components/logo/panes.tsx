import { useId } from 'react';
import styles from './panes.module.css';

// A mark made of four panes, some with one round corner, that square off into a plain window under the pointer.

type Corner = 'top-left' | 'top-right' | 'bottom-right';
export type Panes = [Corner | null, Corner | null, Corner | null, Corner | null];

const PANE = 30;
const places = [[14, 14], [56, 14], [14, 56], [56, 56]] as const;

export function PaneMark({ panes, size, className = '' }: { /** The round corner of each pane, across and then down. */ panes: Panes; size: number; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className={`${styles.mark} ${className}`} fill="currentColor">
      {panes.map((corner, i) => {
        const [x, y] = places[i];
        if (!corner) return <rect key={i} x={x} y={y} width={PANE} height={PANE} />;
        // A square twice the pane's size, all its corners round, that the pane shows one corner of.
        return (
          <g key={i}>
            <clipPath id={`${id}${i}`}><rect x={x} y={y} width={PANE} height={PANE} /></clipPath>
            <g clipPath={`url(#${id}${i})`}>
              <rect className={styles.round} x={corner.endsWith('left') ? x : x - PANE} y={corner.startsWith('top') ? y : y - PANE} width={PANE * 2} height={PANE * 2} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
