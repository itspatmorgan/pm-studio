/** @studio-id d2tyfv5vnc1cke4n */
import { useState } from 'react';
import { EssayArt, everyEssay } from '@/systems/paper/components/essay-timeline';
import { Block } from '@/systems/paper/components/hatch';
import { PrincipleDrawing, PrincipleSheet, principles, sections } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { useDark, useReduced } from '@/systems/paper/components/theme-hooks';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/paper/components/tooltip';
import { serif, statement } from '@/systems/paper/components/type';
import { SITE } from './_data/site';
import { Site } from './_components/site';

// The fifty principles, to be read straight down. Each is a row with the same three parts in the same places: its drawing, what it
// means, and the essay he wrote about it, so the essays make a column of their own. All fifty come first on one sheet, a line for each
// part, which is the way to any of them.

const starts = sections.map((_, s) => sections.slice(0, s).reduce((n, x) => n + x.items.length, 0));
const written = principles.filter(p => p.essay).length;
const essayOf = (address?: string) => everyEssay.find(e => e.slug === address?.split('#')[0]);

function Row({ i, dark }: { i: number; dark: boolean }) {
  const p = principles[i];
  const essay = essayOf(p.essay);
  return (
    <li id={`p-${i + 1}`} className="grid scroll-mt-16 grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 gap-y-5 border-b border-foreground/20 py-8 last:border-b-0 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-x-10 lg:grid-cols-[2rem_11rem_minmax(0,1fr)_18rem] lg:gap-x-8 lg:py-8">
      <span className="pt-1.5 text-[14px] text-muted-foreground tabular-nums max-lg:hidden">{i + 1}</span>
      <PrincipleDrawing i={i} className="self-start" />
      <div className="lg:pr-6">
        <h3 className={`${serif} text-[1.5rem] leading-[1.12] tracking-[-0.015em] lg:text-[1.75rem]`}>{p.title}</h3>
        <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-pretty text-muted-foreground">{p.text}</p>
      </div>
      {essay && (
        <a href={`${SITE}/writing/${p.essay}`} className="group col-start-2 flex items-start gap-4 self-start lg:col-start-4">
          <EssayArt essay={essay} dark={dark} plays className="w-14 shrink-0 border border-foreground/20 transition-colors group-hover:border-(--pen) lg:w-16" />
          <span className="pt-0.5">
            <span className={`${serif} block text-[1.0625rem] leading-[1.25] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{essay.title}</span>
            <span className="mt-1.5 block text-[14px] text-muted-foreground tabular-nums">Essay, {essay.date.slice(0, 4)}</span>
          </span>
        </a>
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
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const dark = useDark({ current: root });
  const still = useReduced();
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <Site in="writing">
      <article ref={setRoot} className={wide}>
        <header className="pt-(--section)">
          <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] text-[2.5rem] leading-[1.05] lg:text-[clamp(2.75rem,4.8vw,4.25rem)]`}>What I believe about making things</h1>
          <p className={`${serif} mt-4 text-[1.25rem] leading-snug italic md:mt-5 md:text-[1.375rem]`}>Learned over a lifetime of creative work. I’ve written about {written} of them in essays.</p>
        </header>
        <nav aria-label="All fifty" className="mt-10 mb-(--section) lg:mt-14"><Contents go={go} /></nav>
        {sections.map((s, n) => (
          <section key={s.name} id={`part-${n + 1}`} className="scroll-mt-14 pb-16 md:scroll-mt-16 lg:pb-24">
            <Block as="h2" hatch="ruled" title={s.name} side={`${starts[n] + 1} to ${starts[n] + s.items.length}`} />
            <ol>{s.items.map((p, k) => <Row key={p.title} i={starts[n] + k} dark={dark} />)}</ol>
          </section>
        ))}
      </article>
    </Site>
  );
}
