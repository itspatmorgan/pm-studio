import type { ReactNode } from 'react';
import { serif, small } from '../type';
import styles from './hatch.module.css';

// The drawing's textures. As on an architect's sheet, each kind of thing has its own: diagonal for work, dots for tools, a grid for
// things he made for himself, rules for writing, a cross for people, and plumes, laid over each other as on a wing, for growth.

export type Hatch = 'diagonal' | 'dots' | 'grid' | 'ruled' | 'cross' | 'plumes';
/** Trims a line of type to its capitals and baseline, so it's spaced by eye and not by its line box. */
export const trim = styles.trim;

/** A field of one hatch, in the drawing's ink. */
export function Field({ hatch, fine, quiet, className = '' }: { hatch: Hatch; fine?: boolean; /** In the words' ink and fainter, for a title block. */ quiet?: boolean; className?: string }) {
  return <i aria-hidden="true" className={`${styles.hatch} ${styles[hatch]} ${quiet ? '' : styles.field} ${fine ? styles.fine : ''} block ${className}`} />;
}

/** The shadow something casts, hatched as a drawing shades. It goes behind it, in the same box, and is longer the higher it's held. */
export function Cast({ hatch, up }: { hatch: Hatch; up?: boolean }) {
  return (
    <i aria-hidden="true" className={`${styles.cast} ${up ? styles.up : ''}`}>
      <Field hatch={hatch} fine className="size-full" />
    </i>
  );
}

/** The title block a part of a page opens with: rules from edge to edge, its name, and its hatch running off both sides of the paper.
 * The name starts where the page's words do. With `grid` it's the head of a ruled sheet, as wide as the running head, so their rules meet.
 * The hatch is a 12px tile and the bar a whole number of them high. It's laid from the block outward on both sides, so it meets every rule
 * on a full tile. Where there's no room beside the name, it goes over it, so it comes between one part and the next and the name stays with
 * what it names. The name and what's beside it are both cut to their capitals,
 * so the two share a middle. */
export function Block({ hatch, title, side, grid, as: Tag = 'h3' }: { hatch: Hatch; title: ReactNode; side?: ReactNode; grid?: boolean; as?: 'h2' | 'h3' }) {
  const [across, cell, beside, over] = grid
    ? [`${styles.bleed} lg:grid-cols-[minmax(2.5rem,1fr)_minmax(0,var(--block))_minmax(2.5rem,1fr)]`, 'px-5 max-lg:border-t lg:border-x lg:px-6', 'max-lg:hidden', 'lg:hidden']
    : ['min-[1149px]:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--sheet)_-_2rem))_minmax(0,1fr)]', 'max-sm:px-6 max-[1148px]:border-t min-[1149px]:border-x sm:px-[clamp(1.5rem,calc(2.5rem_-_(100vw_-_1148px)/2),2.5rem)]', 'max-[1148px]:hidden', 'min-[1149px]:hidden'];
  return (
    <div className={`grid border-y border-(--line) ${across}`}>
      <Field quiet hatch={hatch} className={`h-[23px] ${over}`} />
      <Field quiet hatch={hatch} className={`${styles.leftward} ${beside}`} />
      <div className={`flex min-h-[71px] items-center justify-between gap-6 border-(--line) py-4 lg:min-h-[95px] ${cell}`}>
        <Tag className={`${serif} ${styles.trim} ${grid ? 'text-[1.75rem]' : 'text-[1.75rem] max-md:text-(length:--heading)'} tracking-[-0.02em] lg:text-[2.5rem]`}>{title}</Tag>
        {side && <span className={`${small} ${styles.trim} shrink-0`}>{side}</span>}
      </div>
      <Field quiet hatch={hatch} className={beside} />
    </div>
  );
}
