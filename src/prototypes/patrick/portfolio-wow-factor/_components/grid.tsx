import type { ReactNode } from 'react';
import { ArrowUpRight01Icon, HugeiconsIcon } from '@/systems/website/libraries/icons';
import { CropMarks, measure, serif } from './book';
import styles from './wow.module.css';

// The page's drawing sheet. Everything sits on twelve columns: words in the first four, the figure in the other eight,
// so a thing is always named before it's seen. A section opens with a title block, as a drawing does, and the space
// between things comes in three steps: between sections, between the things in one, and between a thing and its parts.

// The site sets its own: the same above what's in a section as below it, and a little less between the things in one.
const SECTION = 'mt-[var(--brand-section,7rem)] md:mt-[var(--brand-section,11rem)]';
const ITEM = 'mt-[var(--brand-item,4rem)] md:mt-[var(--brand-item,7rem)]';
const FIRST = 'mt-[var(--brand-section,3rem)] md:mt-[var(--brand-section,5rem)]';
export const COLUMNS = 'grid gap-x-10 gap-y-7 md:grid-cols-12';
export const link = 'text-foreground underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground';

/** A name that's a link, as the rows at the top of the page set it. */
export const nameLink = 'underline decoration-foreground/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground group-hover:decoration-foreground';

/** What's said of a figure, beside or under it, as Tufte sets his: small, in italic, and only what can't be seen. */
export const caption = `${serif} text-[15px] leading-snug italic text-muted-foreground tabular-nums`;

/** Marks a link that leaves Patrick's own sites, which opens in a new tab. A link that stays gets a plain arrow. */
export function Out({ size = 14, className = '' }: { size?: number; className?: string }) {
  return <HugeiconsIcon icon={ArrowUpRight01Icon} size={size} strokeWidth={1.8} aria-hidden="true" className={`inline-block shrink-0 ${className}`} />;
}

/** Where a section goes next: the one worded link in its bar. Everything else is linked by its own underlined name. */
export type Action = { label: string; href: string };

export function Go({ label, href }: Action) {
  return (
    <a href={href} className={`${link} text-[13px] whitespace-nowrap md:text-[14px]`}>
      {label} →
    </a>
  );
}

/** How a section's bar is hatched, as a drawing hatches its materials, so each part of the page has its own. */
export type Hatch = 'diagonal' | 'dots' | 'grid' | 'ruled' | 'cross';

/** A section, opened by its title block: rules from edge to edge, its name, and where to see all of it. The hatch is a
 * 12px tile, and the bar is a whole number of tiles high. It's laid from the block outward on both sides, so it meets
 * every rule on a full tile and only runs out where the page does. */
export function Section({ part, title, hatch, more, side, children }: { part: string; title: string; hatch: Hatch; more?: Action; /** In place of `more`, when it isn't a plain link. */ side?: ReactNode; children?: ReactNode }) {
  const pattern = `${styles.hatch} ${styles[hatch]}`;
  return (
    <section data-part={part} className={`${SECTION} scroll-mt-14 md:scroll-mt-16`}>
      <div className="grid border-y border-foreground/20 md:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--brand-sheet,1120px)_-_2rem))_minmax(0,1fr)]">
        <div aria-hidden="true" className={`${pattern} ${styles.leftward} hidden md:block`} />
        <div className="flex h-[71px] items-center border-foreground/20 px-6 max-md:border-b sm:px-10 md:h-[95px] md:border-x md:px-6">
          <div className="flex w-full items-baseline justify-between gap-4">
            <h2 className={`${serif} ${styles.trim} text-[1.75rem] tracking-[-0.02em] md:text-[2.5rem]`}>{title}</h2>
            {(more || side) && <span className={styles.trim}>{more ? <Go {...more} /> : side}</span>}
          </div>
        </div>
        <div aria-hidden="true" className={`${pattern} hidden md:block`} />
        <div aria-hidden="true" className={`${pattern} ${styles.middle} h-[23px] md:hidden`} />
      </div>
      {children}
    </section>
  );
}

/** One thing in a section: its name, linked if it goes somewhere, and what it is, then its figure. `index` is what the figure is
 * telling, if it has a story, and sits under the words on a wide page and under the figure on a phone. */
export function Item({ name, href, children, action, index, figure, first = false }: { name: ReactNode; href?: string; children?: ReactNode; action?: ReactNode; index?: ReactNode; figure: ReactNode; first?: boolean }) {
  return (
    <article className={`${measure} ${first ? FIRST : ITEM}`}>
      <div className={`${COLUMNS} md:grid-rows-[auto_1fr]`}>
        <div className="md:col-span-4">
          <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em]`}>{href ? <a href={href} className={nameLink}>{name}</a> : name}</h3>
          {children && <p className="mt-2.5 max-w-[34ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">{children}</p>}
          {action && <div className="mt-4">{action}</div>}
        </div>
        <div className="min-w-0 md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1">{figure}</div>
        {index && <div className="md:col-span-4 md:row-start-2 md:self-end">{index}</div>}
      </div>
    </article>
  );
}

/** A figure's frame: square corners and a hairline. `dots` lays it on the sheet's dot grid. `marks` adds crop marks, kept
 *  for the two full-width sheets that are compositions of their own: the hero's drawing and Design Studio's plate. */
export function Plate({ children, dots = false, marks = false, className = '' }: { children: ReactNode; dots?: boolean; marks?: boolean; className?: string }) {
  return (
    <div className={`relative border border-foreground/20 bg-background ${dots ? styles.dots : ''} ${className}`}>
      {marks && <CropMarks />}
      {children}
    </div>
  );
}

/** Closer looks at the thing above them, three across, each named over its picture. */
export function Details({ children }: { children: ReactNode }) {
  return <div className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-3">{children}</div>;
}
export function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <figure>
      <figcaption className="mb-3 text-[14px]">{name}</figcaption>
      <div className="overflow-hidden border border-foreground/20">{children}</div>
    </figure>
  );
}
