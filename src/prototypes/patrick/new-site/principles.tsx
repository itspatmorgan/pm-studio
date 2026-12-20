/** @studio-id d2tyfv5vnc1cke4n */
import { useState } from 'react';
import { everyEssay } from '@/systems/paper/components/essay-timeline';
import { Block, type Hatch } from '@/systems/paper/components/hatch';
import { Opens } from '@/systems/paper/components/opens';
import { Passage } from '@/systems/paper/components/ovid';
import { PrincipleDrawing, PrincipleSheet, principles, sections } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { useReduced } from '@/systems/paper/components/theme-hooks';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/paper/components/tooltip';
import { serif, statement } from '@/systems/paper/components/type';
import { DRAWINGS, SITE } from './_data/site';
import { Site } from './_components/site';

// The fifty principles, to be read straight down. They're one ruled sheet: the rules of a part's title block carry on down its rows, and
// each row has the same cells, for its drawing, what it means, and the essay he wrote about it, which is only a way to read more. All fifty come first on one sheet, a line for each
// part, which is the way to any of them.

const starts = sections.map((_, s) => sections.slice(0, s).reduce((n, x) => n + x.items.length, 0));
/** Each part has its own, so it's known by its band: making, people, the steps of it, tools, feathers, and everything joined up. */
const HATCHES: Hatch[] = ['diagonal', 'cross', 'ruled', 'dots', 'plumes', 'grid'];
const essayOf = (address?: string) => everyEssay.find(e => e.slug === address?.split('#')[0]);

/** Starts at the top of its capitals. */
const TOP = '[text-box:trim-start_cap_alphabetic]';

/** Four cells, each the same on every row: its number, its drawing, what it means, and the essay. Every row is as tall as the
 * next, and what's in its cells starts on one line, from the top of the drawing to the top of the capitals. */
function Row({ i }: { i: number }) {
  const p = principles[i];
  const essay = essayOf(p.essay);
  return (
    <li id={`p-${i + 1}`} className="grid scroll-mt-14 grid-cols-[7.5rem_minmax(0,1fr)] border-t border-foreground/25 first:border-t-0 md:scroll-mt-16 md:grid-cols-[14rem_minmax(0,1fr)] lg:min-h-[11.5rem] lg:grid-cols-[4.5rem_15rem_minmax(0,1fr)_14rem]">
      <span className={`${TOP} pt-6 pl-6 text-[14px] text-muted-foreground tabular-nums max-lg:hidden`}>{i + 1}</span>
      <div className="row-span-2 grid items-center border-r max-lg:items-start max-lg:pt-2 lg:row-span-1 border-foreground/25 lg:border-l"><PrincipleDrawing i={i} /></div>
      <div className="px-5 py-6 sm:px-6">
        <h3 className={`${serif} ${TOP} text-[1.375rem] leading-[1.6875rem] tracking-[-0.01em] lg:text-[1.5rem]`}>{p.title}</h3>
        <p className="mt-2 max-w-[52ch] text-[15px] leading-6 text-pretty text-muted-foreground">{p.text}</p>
      </div>
      {essay ? (
        <a href={`${SITE}/writing/${p.essay}`} className="group border-foreground/25 px-5 pb-7 max-lg:col-start-2 sm:px-6 lg:border-l lg:py-6">
          <span className={`${serif} ${TOP} block text-[1rem] leading-[1.3rem] underline decoration-foreground/25 decoration-1 underline-offset-4 transition-colors group-hover:decoration-foreground`}>{essay.title}</span>
          <span className="mt-2 block text-[14px] text-muted-foreground tabular-nums">Essay, {essay.date.slice(0, 4)}</span>
        </a>
      ) : (
        <span className="border-l border-foreground/25 max-lg:hidden" />
      )}
    </li>
  );
}

/** All fifty, a line for each part. Each runs along under the pointer, and goes to its place below. */
function Contents({ go }: { go: (id: string) => void }) {
  const [at, setAt] = useState<number | null>(null);
  const [across, setAcross] = useState(0.85);
  return (
    <TooltipProvider delay={0}>
      <ol className="border-t border-foreground/20">
        {sections.map((s, n) => (
          <li key={s.name} className="grid items-center gap-x-8 gap-y-3 border-b border-foreground/20 py-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-3">
            <button type="button" onClick={() => go(`part-${n + 1}`)} className={`${serif} cursor-pointer text-left text-[1.25rem] leading-tight decoration-foreground/40 decoration-1 underline-offset-4 hover:underline`}>{s.name}</button>
            <ol className="grid grid-cols-7 gap-1.5 sm:grid-cols-11 sm:gap-2">
              {s.items.map((p, k) => {
                const i = starts[n] + k;
                return (
                  <li key={p.title}>
                    <Tooltip>
                      <TooltipTrigger
                        aria-label={`${i + 1}. ${p.title}`}
                        onClick={() => go(`p-${i + 1}`)}
                        onPointerLeave={() => setAt(null)}
                        onPointerMove={e => {
                          if (e.pointerType !== 'mouse') return;
                          const box = e.currentTarget.getBoundingClientRect();
                          setAt(i);
                          setAcross(Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)));
                        }}
                        className={`block w-full cursor-pointer border p-1 transition-[background-color,color,border-color] duration-150 ${at === i ? 'border-(--pen) bg-(--stock) text-(--on-stock)' : 'border-foreground/20 text-(--pen)'}`}
                      >
                        <PrincipleSheet i={i} t={at === i ? across : 0.85} className="w-full" />
                      </TooltipTrigger>
                      <TooltipContent className={`${serif} rounded-none text-[15px]`}>{p.title}</TooltipContent>
                    </Tooltip>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </TooltipProvider>
  );
}

export default function Principles() {
  const still = useReduced();
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <Site in="principles">
      <article className={wide}>
        <header className="pt-(--section)">
          <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] text-[2.5rem] leading-[1.05] lg:text-[clamp(2.75rem,4.8vw,4.25rem)]`}>50 principles for makers</h1>
          {/* The way in to the drawings stands beside the words, and ends where the sheet does. */}
          <div className="mt-4 flex items-center justify-between gap-x-10 gap-y-7 max-lg:flex-col max-lg:items-start md:mt-5">
            <p className={`${serif} text-[1.25rem] leading-snug italic md:text-[1.375rem]`}>Learned over a lifetime of creative work. I’ve written about many of them in my essays.</p>
            <div className="shrink-0"><Opens apart name="50 principles for makers" label="See the drawings in Design Studio" {...DRAWINGS} /></div>
          </div>
        </header>
        <nav aria-label="All fifty" className="mt-10 mb-(--section) lg:mt-14"><Contents go={go} /></nav>
        {sections.map((s, n) => (
          <section key={s.name} id={`part-${n + 1}`} className="scroll-mt-14 md:scroll-mt-16">
            <Block as="h2" hatch={HATCHES[n]} title={s.name} side={`${starts[n] + 1} to ${starts[n] + s.items.length}`} />
            <ol className={`-mx-6 border-foreground/25 sm:-mx-10 lg:mx-0 lg:border-x ${n === sections.length - 1 ? 'border-b' : ''}`}>{s.items.map((p, k) => <Row key={p.title} i={starts[n] + k} />)}</ol>
          </section>
        ))}
      </article>
      <Passage of="binding" />
    </Site>
  );
}
