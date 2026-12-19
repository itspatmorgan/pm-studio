import type { ReactNode } from 'react';
import { Field as HatchField, trim, type Hatch } from '../hatch';
import { nameLink, serif } from '../type';

// The page's drawing sheet. Everything sits on twelve columns, so a thing is always named before it's seen. A section opens with a title
// block, as a drawing does, and the space between things comes in two steps: between sections, and between the things in one.

const ITEM = 'mt-(--item)';
const FIRST = 'mt-(--section)';
/** The sheet's twelve columns: words in the first four, the figure in the other eight. */
export const COLUMNS = 'grid gap-x-10 gap-y-7 md:grid-cols-12';
/** The width everything on a page is set to. */
export const wide = 'mx-auto w-full max-w-(--sheet) px-6 sm:px-10';

/** A section, opened by its title block: rules from edge to edge, its name, and where to see all of it. The hatch is a
 * 12px tile, and the bar is a whole number of tiles high. It's laid from the block outward on both sides, so it meets
 * every rule on a full tile and only runs out where the page does. Where there's no room for it, the name keeps to
 * the sheet's own margin, over what it names. */
export function Section({ part, title, hatch, side, children }: { part: string; title: string; hatch: Hatch; /** A link to all of it. */ side?: ReactNode; children?: ReactNode }) {
  return (
    <section data-part={part} className={`mt-(--section) scroll-mt-14 md:scroll-mt-16`}>
      <div className="grid border-y border-foreground/20 md:grid-cols-[minmax(0,1fr)_minmax(0,calc(var(--sheet)_-_2rem))_minmax(0,1fr)]">
        <HatchField quiet hatch={hatch} className="hidden -scale-x-100 md:block" />
        <div className="flex h-[71px] items-center border-foreground/20 px-6 max-md:border-b sm:px-10 md:h-[95px] md:px-[clamp(1.5rem,calc(2.5rem_-_(100vw_-_1148px)/2),2.5rem)] min-[1149px]:border-x">
          <div className="flex w-full items-baseline justify-between gap-4">
            <h2 className={`${serif} ${trim} text-[1.75rem] tracking-[-0.02em] md:text-[2.5rem]`}>{title}</h2>
            {side && <span className={trim}>{side}</span>}
          </div>
        </div>
        <HatchField quiet hatch={hatch} className="hidden md:block" />
        <HatchField quiet hatch={hatch} className="h-[23px] md:hidden" />
      </div>
      {children}
    </section>
  );
}

/** One thing in a section: its name, linked if it goes somewhere, and what it is, then its figure. `index` is what the figure is
 * telling, if it has a story, and sits under the words on a wide page and under the figure on a phone. */
export function Item({ name, href, children, action, index, figure, first = false }: { name: ReactNode; href?: string; children?: ReactNode; action?: ReactNode; index?: ReactNode; figure: ReactNode; first?: boolean }) {
  return (
    <article className={`${wide} ${first ? FIRST : ITEM}`}>
      <div className={`${COLUMNS} md:grid-rows-[auto_1fr]`}>
        {/* With nothing under it, the name keeps beside its figure. It hangs from the figure's top edge by its capitals. */}
        <div className={`md:col-span-4 ${index ? '' : 'md:row-span-2'}`}>
          <div className={index ? '' : 'md:sticky md:top-28'}>
            <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em] [text-box:trim-both_cap_alphabetic]`}>{href ? <a href={href} className={nameLink}>{name}</a> : name}</h3>
            {children && <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">{children}</p>}
            {action && <div className="mt-5">{action}</div>}
          </div>
        </div>
        <div className="min-w-0 md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1">{figure}</div>
        {index && <div className="md:col-span-4 md:row-start-2 md:self-end">{index}</div>}
      </div>
    </article>
  );
}

