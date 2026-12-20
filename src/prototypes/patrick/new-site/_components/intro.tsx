import type { CSSProperties, ReactNode } from 'react';
import { everyEssay } from '@/systems/paper/components/essay-timeline';
import { inks } from '@/systems/paper/components/ink';
import { Mark } from '@/systems/paper/components/mark';
import { PatternArt } from '@/systems/paper/components/pattern-engine';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/paper/components/tooltip';
import { Product } from '@/systems/paper/components/work-card';
import rua from '../assets/rua.webp';
import styles from './site.module.css';

// What he does now, in four rows set as everything else on the page is: its name, then what it is in plain words. The line over them
// has said that he designs and builds, so no row says it again, and the note under each picture says what the row doesn't. Hover
// shows it, moving, in a picture that follows the cursor, and a press goes to its part of the page. Touch has no hover, so there a
// tap just goes.

type Line = { id: string; name: string; says: string; note: string; picture: ReactNode };

const lines: Line[] = [
  {
    id: 'work',
    name: 'Sublime Security',
    says: 'My day job: AI agents that stop email attacks',
    note: 'When an attack gets through, ADÉ writes the rule that stops the next one.',
    picture: <Product of="sublime-agents" />,
  },
  {
    id: 'design-studio',
    name: 'Design Studio',
    says: 'An open-source tool for prototyping with AI',
    note: 'First made for Sublime’s product team, then rebuilt for everyone',
    picture: <Product of="design-studio" />,
  },
  {
    id: 'projects',
    name: 'Independent projects',
    says: 'A street in Lisbon, an art engine and a logo that moves',
    note: 'Rua dos Azulejos, Pattern Engine and Pixel Mark',
    picture: (
      <div className="grid size-full grid-cols-[1.7fr_1fr] gap-px bg-foreground/15">
        <img src={rua} alt="" className="size-full object-cover" />
        <div className="grid grid-rows-2 gap-px">
          <div className="relative">
            <PatternArt visual={{ pattern: 'harmonograph', seed: 164 }} colors={inks} fps={30} pointer={false} />
          </div>
          <div className="flex items-center justify-center bg-background">
            <Mark className="size-12" />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'writing',
    name: 'Unknown Arts',
    says: 'A newsletter on design and AI, with 7,700+ readers',
    note: `${everyEssay.length} essays since 2022, each with its own drawing`,
    picture: (
      <div className="grid size-full grid-cols-2 gap-px bg-foreground/15">
        <div className="relative">
          <PatternArt visual={{ pattern: 'subdivision', seed: 915 }} colors={inks} fps={30} pointer={false} />
        </div>
        <div className="relative">
          <PatternArt visual={{ pattern: 'attractor', seed: 900 }} colors={inks} fps={30} pointer={false} />
        </div>
      </div>
    ),
  },
];

export function Intro({ go, after }: { go: (id: string) => void; /** When something comes in, in seconds after the page opens. */ after: (seconds: number) => CSSProperties }) {
  return (
    <TooltipProvider delay={90}>
      <div className="h-full">
        <ul className={`${styles.rows} flex h-full flex-col`}>
          {lines.map((line, i) => (
            <li key={line.id} style={after(1.5 + i * 0.12)} className={`${styles.arrives} flex-1 border-b border-foreground/20 first:border-t`}>
              <Tooltip trackCursorAxis="both">
                <TooltipTrigger onClick={() => go(line.id)} className="group grid h-full w-full cursor-pointer content-center items-baseline gap-x-10 gap-y-1 py-4 text-left md:grid-cols-8">
                  <span className={`${'font-serif'} text-[1.1875rem] leading-tight md:col-span-3`}>
                    <span className="underline decoration-foreground/30 decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-foreground group-data-popup-open:decoration-foreground">{line.name}</span>
                  </span>
                  <span className="text-[15px] leading-snug text-pretty text-muted-foreground md:col-span-5">{line.says}</span>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={28} className={`${styles.card} w-[340px] max-w-none rounded-none border border-foreground/25 p-0 text-foreground transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none`}>
                  <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden">
                    {line.picture}
                  </div>
                  <p className={`${'font-serif'} border-t border-foreground/15 px-4 py-3 text-[15px] leading-snug text-pretty`}>{line.note}</p>
                </TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>
    </TooltipProvider>
  );
}
