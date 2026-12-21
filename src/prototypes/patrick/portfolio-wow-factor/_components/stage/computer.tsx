import { useRef, type CSSProperties, type ReactNode } from 'react';
import styles from './computer.module.css';

// A desktop computer, modeled in the page, with the real product running on its screen. It's seen from the side, turns to face
// you, and then you go in until the screen is all there is. The screen is laid out at the size it ends at, so it's sharp there.

export type Pose = 'side' | 'front' | 'in';

/** A solid block: how wide, high and deep, and where the middle of its front is. */
function Block({ w, h, d, x = '0px', y = '0px', z = '0px', className }: { w: string; h: string; d: string; x?: string; y?: string; z?: string; className: string }) {
  return (
    <div className={`${styles.block} ${className}`} style={{ '--w': w, '--h': h, '--d': d, transform: `translate3d(calc(${x} - 50%), calc(${y} - 50%), ${z})` } as CSSProperties}>
      {['front', 'left', 'right', 'top', 'bottom'].map(side => (
        <i key={side} data-side={side} />
      ))}
    </div>
  );
}

export function Computer({ pose, still, children }: { pose: Pose; still: boolean; children: ReactNode }) {
  const lean = useRef<HTMLDivElement>(null);
  return (
    <div
      className={styles.room}
      data-pose={pose}
      data-still={still || undefined}
      onPointerMove={e => {
        // It turns a little with the pointer, so it's plainly a thing in a room.
        const box = e.currentTarget.getBoundingClientRect();
        lean.current?.style.setProperty('--lx', String((e.clientX - box.left) / box.width - 0.5));
        lean.current?.style.setProperty('--ly', String((e.clientY - box.top) / box.height - 0.5));
      }}
    >
      <div className={styles.model}>
        <div ref={lean} className={styles.lean}>
          <div className={styles.desk} />
          <Block className={styles.metal} w="25cqw" h="1cqw" d="19cqw" y="44.4cqw" z="5cqw" />
          <Block className={styles.metal} w="19cqw" h="30cqw" d="1.2cqw" y="29cqw" z="-9cqw" />
          <Block className={styles.metal} w="104cqw" h="66.5cqw" d="3.4cqw" z="-0.05cqw" />
          <Block className={styles.keys} w="46cqw" h="1cqw" d="15cqw" x="-6cqw" y="44.4cqw" z="38cqw" />
          <Block className={styles.mouse} w="7cqw" h="1.6cqw" d="11cqw" x="27cqw" y="44.1cqw" z="36cqw" />
          <div className={styles.screen}>{children}</div>
          <div className={styles.glass} />
        </div>
      </div>
    </div>
  );
}
