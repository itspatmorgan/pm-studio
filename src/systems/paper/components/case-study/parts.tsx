import type { ReactNode } from 'react';
import { body, heading, link, name, small } from '../type';

// What a case study has besides demos: something a person said, and how the work went over time.

/** Someone's published words. `by` says who they are and links to where they said it. */
export function Quote({ by, children }: { by: ReactNode; children: ReactNode }) {
  return (
    <figure className="mt-16 border-t border-(--line) pt-8 md:mt-24 md:pt-10">
      <blockquote className={`${heading} max-w-[30ch]`}>{children}</blockquote>
      <figcaption className="mt-5 text-[15px] text-muted-foreground md:mt-7">{by}</figcaption>
    </figure>
  );
}

export type Moment = { when: string; what: string; note: string; href?: string };

/** Month by month, what happened. */
export function Moments({ label, items }: { label: string; items: Moment[] }) {
  return (
    <ol aria-label={label} className="mt-10 border-b border-(--line) md:mt-14">
      {items.map(m => (
        <li key={m.when} className="grid gap-x-14 gap-y-1.5 border-t border-(--line) py-5 md:grid-cols-12 md:items-baseline md:py-6">
          <span className={`${small} md:col-span-2`}>{m.when}</span>
          <span className={`${name} md:col-span-5`}>
            {m.href ? <a href={m.href} target="_blank" rel="noopener noreferrer" className={link}>{m.what}</a> : m.what}
          </span>
          <span className={`${body} md:col-span-5`}>{m.note}</span>
        </li>
      ))}
    </ol>
  );
}
