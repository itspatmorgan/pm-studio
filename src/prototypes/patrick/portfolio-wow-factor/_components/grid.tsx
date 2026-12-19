import type { ReactNode } from 'react';
import { CropMarks, measure, serif } from './book';
import styles from './wow.module.css';

// The page's drawing sheet. Everything sits on twelve columns: words in the first four, the figure in the other eight,
// so a thing is always named before it's seen. A section opens with a title block, as a drawing does, and the space
// between things comes in three steps: between sections, between the things in one, and between a thing and its parts.

const SECTION = 'mt-28 md:mt-44';
const ITEM = 'mt-16 md:mt-28';
const FIRST = 'mt-12 md:mt-20';
export const COLUMNS = 'grid gap-x-10 gap-y-7 md:grid-cols-12';
export const link = 'text-foreground underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground';

/** How a section's bar is hatched, as a drawing hatches its materials, so each part of the page has its own. */
export type Hatch = 'diagonal' | 'dots' | 'grid' | 'ruled' | 'cross';

/** A section, opened by its title block: rules from edge to edge, its name, and where to see all of it. */
export function Section({ part, title, hatch, more, children }: { part: string; title: string; hatch: Hatch; more?: ReactNode; children?: ReactNode }) {
  return (
    <section data-part={part} className={`${SECTION} scroll-mt-14 md:scroll-mt-16`}>
      <div className={`${styles.hatch} ${styles[hatch]} border-y border-foreground/20 pb-2.5 md:pb-0`}>
        <div className={measure}>
          <div className={`${styles.paper} -mx-6 flex items-baseline justify-between gap-4 border-foreground/20 bg-background px-6 py-6 max-md:border-b md:border-x md:py-7`}>
            <h2 className={`${serif} text-[2rem] leading-none tracking-[-0.02em] md:text-[2.75rem]`}>{title}</h2>
            {more && <div className="text-[13px] whitespace-nowrap md:text-[14px]">{more}</div>}
          </div>
        </div>
      </div>
      {children}
    </section>
  );
}

/** One thing in a section: its name and what it is, then its figure. `index` is what the figure is telling, if it has
 * a story, and sits under the words on a wide page and under the figure on a phone. */
export function Item({ name, children, index, figure, first = false }: { name: ReactNode; children?: ReactNode; index?: ReactNode; figure: ReactNode; first?: boolean }) {
  return (
    <article className={`${measure} ${first ? FIRST : ITEM}`}>
      <div className={`${COLUMNS} md:grid-rows-[auto_1fr]`}>
        <div className="md:col-span-4">
          <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em]`}>{name}</h3>
          {children && <div className="mt-2.5 max-w-[34ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">{children}</div>}
        </div>
        <div className="min-w-0 md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1">{figure}</div>
        {index && <div className="md:col-span-4 md:row-start-2 md:self-end">{index}</div>}
      </div>
    </article>
  );
}

/** A figure's frame: square corners, a hairline and crop marks. `dots` lays it on the sheet's dot grid. */
export function Plate({ children, dots = false, className = '' }: { children: ReactNode; dots?: boolean; className?: string }) {
  return (
    <div className={`relative border border-foreground/20 bg-background ${dots ? styles.dots : ''} ${className}`}>
      <CropMarks />
      {children}
    </div>
  );
}

/** Closer looks at the thing above them, three across, each named over its picture. */
export function Details({ children }: { children: ReactNode }) {
  return <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-3 md:mt-16">{children}</div>;
}
export function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <figure>
      <figcaption className="mb-3 text-[14px]">{name}</figcaption>
      <div className="overflow-hidden border border-foreground/20">{children}</div>
    </figure>
  );
}
