import { Popover } from '@base-ui/react/popover';
import type { ReactNode } from 'react';
import { usePortalContainer } from '#studio/runtime';
import { Cast } from '../hatch';
import { caption } from '../type';
import styles from './gloss.module.css';

// A gloss: a note on a word. The word is dotted under, and pointing at it (or tapping it) lifts a small card off the page, on the one
// shadow Paper draws. So the story reads straight through, and what's behind a word is there for whoever wants it.

export function Gloss({ on, children, wide, side = 'top' }: { /** The words in the sentence that open it. */ on: ReactNode; /** What's behind them. */ children: ReactNode; /** Room for pictures. */ wide?: boolean; side?: 'top' | 'bottom' }) {
  const container = usePortalContainer();
  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={140} closeDelay={160} nativeButton={false} render={<span tabIndex={0} />} className={styles.glossed}>
        {on}
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Positioner side={side} sideOffset={14} collisionPadding={16} className="z-50">
          <Popover.Popup className={`${styles.card} relative ${wide ? 'w-[min(26rem,calc(100vw-2rem))]' : 'w-[min(19rem,calc(100vw-2rem))]'} outline-none`}>
            <Cast hatch="cross" />
            <div className="relative border border-(--line) bg-background p-4 font-serif text-[16px] leading-[1.45] text-pretty">{children}</div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** A gloss's own small print: where it's from, or where to read more. */
export const Small = ({ children }: { children: ReactNode }) => <p className={`${caption} mt-2 text-[14px]`}>{children}</p>;

type Print = { src: string; alt: string };
/** Photos as prints dropped on a table: stacked as the card opens, then fanned out. */
export function Prints({ of }: { of: Print[] }) {
  const turns = [-7, 2, 8, -3];
  return (
    <div className="relative h-[9.5rem]">
      {of.map((p, i) => (
        <img
          key={p.src}
          src={p.src}
          alt={p.alt}
          className={`${styles.print} absolute top-2 w-[10.5rem] border-[5px] border-background bg-background shadow-[0_0_0_1px_var(--line)]`}
          style={{ left: `calc(${(i / Math.max(1, of.length - 1)) * 100}% - ${(i / Math.max(1, of.length - 1)) * 10.5}rem)`, ['--turn' as string]: `${turns[i % turns.length]}deg`, ['--wait' as string]: `${i * 60}ms`, zIndex: i }}
        />
      ))}
    </div>
  );
}
