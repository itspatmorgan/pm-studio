import type { ReactNode } from 'react';
import { serif } from '../book';
import type { Hatch } from '../grid';
import wow from '../wow.module.css';
import styles from './stage.module.css';

// The drawing's textures, and what they mean. As on an architect's sheet, each kind of thing has its own hatch: the names in the
// bar are the key, a piece on the table casts its shadow in it, and the page it opens is sectioned with it.

const kinds: Record<string, Hatch> = {
  'sublime-agents': 'diagonal',
  'design-studio': 'diagonal',
  'query-language': 'diagonal',
  expansion: 'diagonal',
  studio: 'dots',
  rua: 'grid',
  patterns: 'grid',
  mark: 'grid',
  writing: 'ruled',
  principles: 'ruled',
  portrait: 'cross',
};
export const hatchOf = (film?: string): Hatch => kinds[film ?? ''] ?? 'diagonal';

/** A field of one hatch, in the drawing's ink. */
export function Field({ hatch, fine, className = '' }: { hatch: Hatch; fine?: boolean; className?: string }) {
  return <i aria-hidden="true" className={`${wow.hatch} ${wow[hatch]} ${styles.field} ${fine ? styles.fine : ''} block ${className}`} />;
}

/** The shadow something casts, hatched as a drawing shades. It goes behind it, in the same box, and is longer the higher it's held. */
export function Cast({ hatch, up }: { hatch: Hatch; up?: boolean }) {
  return (
    <i aria-hidden="true" className={`${styles.cast} ${up ? styles.up : ''}`}>
      <Field hatch={hatch} fine className="size-full" />
    </i>
  );
}

/** A part of a page, opened by its title block, with the hatch running off both edges of the paper. */
export function Block({ hatch, title, side, as: Tag = 'h3' }: { hatch: Hatch; title: ReactNode; side?: ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <div className={`${styles.bleed} grid border-y border-foreground/25 lg:grid-cols-[minmax(48px,1fr)_minmax(0,var(--block))_minmax(48px,1fr)]`}>
      <Field hatch={hatch} className={`${wow.leftward} max-lg:hidden`} />
      <div className="flex min-h-[71px] items-center justify-between gap-6 border-foreground/25 px-5 py-4 max-lg:border-b lg:min-h-[95px] lg:border-x lg:px-6">
        <Tag className={`${serif} ${wow.trim} text-[1.625rem] tracking-[-0.02em] lg:text-[2.25rem]`}>{title}</Tag>
        {side && <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{side}</span>}
      </div>
      <Field hatch={hatch} className="max-lg:hidden" />
      <Field hatch={hatch} className="h-[23px] lg:hidden" />
    </div>
  );
}
