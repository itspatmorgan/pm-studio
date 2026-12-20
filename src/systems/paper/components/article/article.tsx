import type { ReactNode } from 'react';
import { monthOf, type Essay } from '../essay-timeline';
import { Caption } from '../figure';
import { inks } from '../ink';
import { PatternArt, visualCaption, type PatternVisual } from '../pattern-engine';
import { Prose } from '../prose';
import { serif, statement } from '../type';

// One essay, to be read. It's a single column, as wide as `Prose` is, and everything is in it one after another: the title, a
// line, when it's from, its art, then the essay. The words are in Newsreader, since it's him talking.

export function Article({ essay, opens, source, after, children }: { essay: Essay; /** The way into the tool that drew the art, in its corner. */ opens?: (visual: PatternVisual) => ReactNode; /** Where it was first published, under its last line. */ source?: ReactNode; /** What comes after it. */ after?: ReactNode; children: ReactNode }) {
  const visual: PatternVisual = { version: 2, pattern: essay.pattern, seed: essay.seed };
  return (
    <article className="mx-auto w-full max-w-[calc(var(--prose)+5rem)] px-6 pt-(--section) sm:px-10">
      <header>
        <h1 className={`${statement} text-[2.375rem] leading-[1.06] [text-box:trim-start_cap_alphabetic] md:text-[3.125rem]`}>{essay.title}</h1>
        <p className={`${serif} mt-4 text-[1.25rem] leading-[1.35] italic md:mt-5 md:text-[1.5rem]`}>{essay.about}</p>
        <p className="mt-5 text-[15px] text-muted-foreground tabular-nums md:mt-6"><time dateTime={essay.date}>{monthOf(essay.date)}</time> · {essay.theme}</p>
      </header>
      <figure className="mt-10 md:mt-12">
        <div className="relative aspect-square overflow-hidden border border-foreground/20 sm:aspect-[1200/630]">
          <PatternArt visual={visual} colors={inks} />
          {opens?.(visual)}
        </div>
        <Caption>{visualCaption(visual)}</Caption>
      </figure>
      <div className="mt-10 md:mt-14"><Prose>{children}</Prose></div>
      {source && <p className="mt-12 border-t border-foreground/20 pt-5 text-[15px] text-muted-foreground">{source}</p>}
      {after}
    </article>
  );
}
