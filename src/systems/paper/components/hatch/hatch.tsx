import type { ReactNode } from 'react';
import { serif } from '../type';
import styles from './hatch.module.css';

// The drawing's textures. As on an architect's sheet, each kind of thing has its own: diagonal for work, dots for tools, a grid for
// things he made for himself, rules for writing, a cross for people, and plumes, laid over each other as on a wing, for growth.

export type Hatch = 'diagonal' | 'dots' | 'grid' | 'ruled' | 'cross' | 'plumes';
/** Trims a line of type to its capitals and baseline, so it's spaced by eye and not by its line box. */
export const trim = styles.trim;

/** A field of one hatch, in the drawing's ink. */
export function Field({ hatch, fine, quiet, className = '' }: { hatch: Hatch; fine?: boolean; /** In the words' ink and fainter, for a section's title block. */ quiet?: boolean; className?: string }) {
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

/** A part of a page, opened by its title block, with the hatch running off both edges of the paper. It's as wide as the running head, so their rules meet. */
export function Block({ hatch, title, side, as: Tag = 'h3' }: { hatch: Hatch; title: ReactNode; side?: ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <div className={`${styles.bleed} grid border-y border-foreground/25 lg:grid-cols-[minmax(2.5rem,1fr)_minmax(0,var(--block))_minmax(2.5rem,1fr)]`}>
      <Field hatch={hatch} className={`${styles.leftward} max-lg:hidden`} />
      <div className="flex min-h-[71px] items-center justify-between gap-6 border-foreground/25 px-5 py-4 max-lg:border-b lg:min-h-[95px] lg:border-x lg:px-6">
        <Tag className={`${serif} ${styles.trim} text-[1.625rem] tracking-[-0.02em] lg:text-[2.25rem]`}>{title}</Tag>
        {side && <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{side}</span>}
      </div>
      <Field hatch={hatch} className="max-lg:hidden" />
      <Field hatch={hatch} className="h-[23px] lg:hidden" />
    </div>
  );
}
