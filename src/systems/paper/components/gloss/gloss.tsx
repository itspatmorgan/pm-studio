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
          <Popover.Popup className={`${styles.card} relative ${wide ? 'w-[min(28rem,calc(100vw-2rem))]' : 'w-[min(19rem,calc(100vw-2rem))]'} outline-none`}>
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

/** A page from somewhere else, as it looks: in a plain window, with where it's from under it. */
export function Shot({ src, alt, from }: { src: string; alt: string; /** Where it's from, as words, not a link. */ from: ReactNode }) {
  return (
    <figure className="mb-3">
      <div className="overflow-hidden border border-(--line) bg-background">
        <div className="flex gap-1 border-b border-(--line) px-2 py-1.5" aria-hidden>
          {[0, 1, 2].map(i => (
            <span key={i} className="size-[5px] rounded-full border border-(--line)" />
          ))}
        </div>
        <img src={src} alt={alt} className={`${styles.shot} block w-full`} />
      </div>
      <figcaption className={`${caption} mt-2 text-[13px] not-italic`}>{from}</figcaption>
    </figure>
  );
}

type Print = { src: string; alt: string };
/** Photos as prints dropped on a table: stacked as the card opens, then fanned out. Each comes to the top, straightened, when it's pointed at. */
export function Prints({ of }: { of: Print[] }) {
  const turns = [-6, 3, -2, 7];
  const drop = [10, 0, 16, 4];
  return (
    <div className="relative h-[12.5rem]">
      {of.map((p, i) => (
        <img
          key={p.src}
          src={p.src}
          alt={p.alt}
          className={`${styles.print} absolute w-[12rem] border-[6px] border-b-[22px] border-background bg-background shadow-[0_0_0_1px_var(--line),0_1px_2px_color-mix(in_oklab,var(--pen)_14%,transparent)]`}
          style={{ top: drop[i % drop.length], left: `calc(${(i / Math.max(1, of.length - 1)) * 100}% - ${(i / Math.max(1, of.length - 1)) * 12}rem)`, ['--turn' as string]: `${turns[i % turns.length]}deg`, ['--wait' as string]: `${i * 70}ms`, zIndex: i }}
        />
      ))}
    </div>
  );
}
