import type { ReactNode } from 'react';
import { Block, type Hatch } from '../hatch';
import { body, name as named, nameLink } from '../type';

// The page's drawing sheet. Everything sits on twelve columns, so a thing is always named before it's seen. A section opens with a title
// block, as a drawing does, and the space between things comes in two steps: between sections, and between the things in one.

const ITEM = 'mt-(--item)';
const FIRST = 'mt-(--section)';
/** The sheet's twelve columns: words in the first four, the figure in the other eight. */
export const COLUMNS = 'grid gap-x-10 gap-y-7 md:grid-cols-12';
/** The width everything on a page is set to. */
export const wide = 'mx-auto w-full max-w-(--sheet) px-6 sm:px-10';

/** A section, opened by its title block. */
export function Section({ part, title, hatch, children }: { part: string; title: string; hatch: Hatch; children?: ReactNode }) {
  return (
    <section data-part={part} className="mt-(--section) scroll-mt-14 md:scroll-mt-16">
      <Block as="h2" hatch={hatch} title={title} />
      {children}
    </section>
  );
}

/** One thing in a section: its name, linked if it goes somewhere, and what it is, then its figure. `index` is what the figure is
 * telling, if it has a story, and sits under the words on a wide page and under the figure on a phone. */
export function Item({ name, href, children, action, index, figure, first = false }: { name: ReactNode; href?: string; children?: ReactNode; action?: ReactNode; index?: ReactNode; figure: ReactNode; /** The first in its section, or on a page, whose title brings the space under it. */ first?: boolean | 'page' }) {
  return (
    <article className={`${wide} ${first === 'page' ? '' : first ? FIRST : ITEM}`}>
      <div className={`${COLUMNS} md:grid-rows-[auto_1fr]`}>
        {/* With nothing under it, the name keeps beside its figure. It hangs from the figure's top edge by its capitals. */}
        <div className={`md:col-span-4 ${index ? '' : 'md:row-span-2'}`}>
          <div className={index ? '' : 'md:sticky md:top-28'}>
            <h3 className={`${named} [text-box:trim-both_cap_alphabetic]`}>{href ? <a href={href} className={nameLink}>{name}</a> : name}</h3>
            {children && <p className={`${body} mt-4 max-w-[34ch]`}>{children}</p>}
            {action && <div className="mt-5">{action}</div>}
          </div>
        </div>
        <div className="min-w-0 md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1">{figure}</div>
        {index && <div className="md:col-span-4 md:row-start-2 md:self-end">{index}</div>}
      </div>
    </article>
  );
}

