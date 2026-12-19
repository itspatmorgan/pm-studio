/** @studio-id vfat5bv7rvxbjkzk */
import { useState } from 'react';
import { Link } from '@module/prototypes';
import { Button } from '@/systems/paper/components/button';
import { EssayTimeline, everyEssay, monthOf } from '@/systems/paper/components/essay-timeline';
import { Caption } from '@/systems/paper/components/figure';
import { Cast } from '@/systems/paper/components/hatch';
import { useInk } from '@/systems/paper/components/ink';
import { PatternCanvas, patternById, visualSearch } from '@/systems/paper/components/pattern-engine';
import { PrincipleSheet } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { social } from '@/systems/paper/components/site-shell';
import { useDark } from '@/systems/paper/components/theme-hooks';
import { Out, serif, statement } from '@/systems/paper/components/type';
import { ENGINE, SITE } from './_data/site';
import { more, Site } from './_components/site';

// Unknown Arts: everything he's written to run along, with the one picked out set large beside its art, and what it all comes down to.

export default function Writing() {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const dark = useDark({ current: root });
  const ink = useInk(dark);
  const [at, setAt] = useState(0);
  const e = everyEssay[at];
  return (
    <Site in="writing">
      <section ref={setRoot} className={`${wide} pt-10 md:pt-16`}>
        <div className="flex items-start gap-10 md:min-h-[26rem] lg:gap-16">
          <div className="min-h-[19rem] min-w-0 flex-1">
            <p className="text-[15px] text-muted-foreground tabular-nums">{monthOf(e.date)}</p>
            <h1 className={`${statement} mt-3 max-w-[22ch] text-[2.25rem] leading-[1.05] md:text-[clamp(2.5rem,4.4vw,4.25rem)]`}>
              <a href={`${SITE}/writing/${e.slug}`} className="decoration-foreground/30 decoration-1 underline-offset-[0.12em] hover:underline">{e.title}</a>
            </h1>
            <p className={`${serif} mt-4 max-w-[44ch] text-[1.125rem] leading-snug text-pretty text-muted-foreground italic md:mt-6 md:text-[1.375rem]`}>{e.about}</p>
          </div>
          {e.pattern && (
            <figure className="w-[clamp(200px,22vw,290px)] shrink-0 max-md:hidden">
              <div className="relative aspect-[4/5]">
                <Cast hatch="ruled" />
                <div className="relative size-full border border-foreground/20 bg-background">
                  <PatternCanvas pattern={e.pattern} seed={e.seed ?? 1} theme={dark ? 'dark' : 'light'} colors={{ bg: ink.bg, ink: ink.ink }} motion={false} pointer={false} />
                </div>
              </div>
              <Caption className="mt-6!">
                <a href={`${ENGINE}?${visualSearch({ version: 2, pattern: e.pattern, seed: e.seed ?? 1 }).replace(/^\?/, '')}`} className="hover:underline">{patternById(e.pattern)?.label}, no. {e.seed}</a>
              </Caption>
            </figure>
          )}
        </div>
        <figure className="mt-10">
          <EssayTimeline named={false} lit={at} onLit={i => i !== null && setAt(i)} />
          <Caption controls={<Button href={social.newsletter} out>Subscribe <Out /></Button>}>{everyEssay.length} essays since 2022, for 7,700+ readers</Caption>
        </figure>
      </section>
      <section className={`${wide} mt-(--section)`}>
        <Link to="principles" className="group block">
          <h2 className={`${statement} max-w-[20ch] text-[2.25rem] leading-[1.05] md:text-[clamp(2.75rem,4.6vw,4.25rem)]`}>It all comes down to 50 principles, so I drew them</h2>
          <span className="mt-10 grid grid-cols-3 gap-2.5 md:mt-14 md:grid-cols-6 md:gap-3">
            {[7, 10, 31, 32, 41, 49].map(i => <PrincipleSheet key={i} i={i} t={0.8} className="w-full border border-foreground/20 p-2 text-(--pen)" />)}
          </span>
          <span className={`${more} mt-7 inline-block`}>All 50 principles →</span>
        </Link>
      </section>
    </Site>
  );
}
