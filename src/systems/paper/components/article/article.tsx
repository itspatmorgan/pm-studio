import type { ReactNode } from 'react';
import { monthOf, type Essay } from '../essay-timeline';
import { Caption } from '../figure';
import { inks } from '../ink';
import { PatternArt, visualCaption, type PatternVisual } from '../pattern-engine';
import { COLUMNS, wide } from '../section';
import { serif, statement } from '../type';
import styles from './article.module.css';

// One essay, to be read. It opens as a page does, with its title and a line, then its art as wide as the sheet. Under that are the
// sheet's two sides: what it is in the first four columns, and the essay in the other eight. The words are in Newsreader, since it's him
// talking, and keep to a line that's easy to read. Pictures take all eight.

/** Words set as an essay: plain HTML, as Markdown makes it, with nothing to add to it. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className={styles.prose}>{children}</div>;
}

/** A picture in an essay. Its caption is what the alt text can't be: what he'd say of it. */
export function Plate({ src, alt, caption: says, width, height }: { src: string; alt: string; caption?: ReactNode; width: number; height: number }) {
  return (
    <figure>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      {says && <Caption>{says}</Caption>}
    </figure>
  );
}

export function Article({ essay, back, opens, aside, after, children }: { essay: Essay; /** The way back to all of them. */ back: ReactNode; /** The way into the tool that drew the art, in its corner. */ opens?: (visual: PatternVisual) => ReactNode; /** Anything else that's true of it, such as where it was first published. */ aside?: ReactNode; /** What comes after it, as wide as the sheet. */ after?: ReactNode; children: ReactNode }) {
  const visual: PatternVisual = { version: 2, pattern: essay.pattern, seed: essay.seed };
  return (
    <article className={`${wide} pt-(--section)`}>
      <header>
        <h1 className={`${statement} text-[2.375rem] leading-[1.06] [text-box:trim-start_cap_alphabetic] md:text-[clamp(2.375rem,4.2vw,3.125rem)]`}>{essay.title}</h1>
        <p className={`${serif} mt-4 max-w-[46em] text-[1.25rem] leading-[1.35] italic md:mt-5 md:text-[1.5rem]`}>{essay.about}</p>
      </header>
      <figure className="mt-10 md:mt-14">
        <div className="relative aspect-square overflow-hidden border border-foreground/20 sm:aspect-[1200/630]">
          <PatternArt visual={visual} colors={inks} />
          {opens?.(visual)}
        </div>
        <Caption>{visualCaption(visual)}</Caption>
      </figure>
      <div className={`${COLUMNS} mt-12 md:mt-20`}>
        <div className="text-[15px] leading-relaxed text-muted-foreground md:col-span-4">
          <p className="text-foreground tabular-nums"><time dateTime={essay.date}>{monthOf(essay.date)}</time></p>
          <p>{essay.theme}</p>
          {aside}
          <p className="mt-5">{back}</p>
        </div>
        <div className="min-w-0 max-md:mt-5 md:col-span-8"><Prose>{children}</Prose></div>
      </div>
      {after}
    </article>
  );
}
