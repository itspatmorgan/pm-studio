import type { ReactNode } from 'react';
import { StudioCard } from '@/systems/website/components/design-studio';
import { Logo } from '@/systems/website/components/logo';
import { SublimeCard } from '@/systems/website/components/sublime';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/website/components/tooltip';
import { Art } from './art';
import { newsletter } from './content';
import rua from '../assets/live/rua.webp';
import styles from './wow.module.css';

// What he does now, in four parallel lines. Each names the thing itself: hover shows it,
// moving, in a picture that follows the cursor, and a press goes to its part of the page. Touch has no hover, so there a
// tap just goes.

type Line = { id: string; verb: string; name: string; rest: string; note: string; picture: ReactNode };

const lines: Line[] = [
  {
    id: 'work',
    verb: 'designing',
    name: 'security agents',
    rest: 'at Sublime',
    note: 'ADÉ writes the rule when a threat gets through.',
    picture: <SublimeCard />,
  },
  {
    id: 'design-studio',
    verb: 'building',
    name: 'Design Studio',
    rest: 'in the open',
    note: 'Prototype with your agent. Open source.',
    picture: <StudioCard size="card" />,
  },
  {
    id: 'experiments',
    verb: 'making',
    name: 'a Lisbon street',
    rest: 'you can walk',
    note: 'Made in Design Studio, with the rest of my experiments.',
    picture: (
      <div className="grid size-full grid-cols-[1.7fr_1fr] gap-px bg-foreground/15">
        <img src={rua} alt="" className="size-full object-cover" />
        <div className="grid grid-rows-2 gap-px">
          <div className="relative">
            <Art visual={{ pattern: 'harmonograph', seed: 164 }} fps={30} pointer={false} />
          </div>
          <div className="flex items-center justify-center bg-background">
            <Logo className="size-12" />
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'writing',
    verb: 'writing',
    name: newsletter.name,
    rest: 'for 7,700+ readers',
    note: 'Essays on craft as AI changes it.',
    picture: (
      <div className="grid size-full grid-cols-2 gap-px bg-foreground/15">
        <div className="relative">
          <Art visual={{ pattern: 'subdivision', seed: 915 }} fps={30} pointer={false} />
        </div>
        <div className="relative">
          <Art visual={{ pattern: 'attractor', seed: 900 }} fps={30} pointer={false} />
        </div>
      </div>
    ),
  },
];

export function Intro({ go }: { go: (id: string) => void }) {
  return (
    <TooltipProvider delay={90}>
      <div className={`${styles.newsreader} h-full text-[1.125rem] leading-[1.3] md:text-[1.25rem]`}>
        <ul className={`${styles.rows} flex h-full flex-col border-t border-foreground/20`}>
          {lines.map(line => (
            <li key={line.id} className="flex-1 border-b border-foreground/20">
              <Tooltip trackCursorAxis="both">
                <TooltipTrigger onClick={() => go(line.id)} className="group grid h-full w-full cursor-pointer grid-cols-[5.5rem_minmax(0,1fr)] items-baseline content-center py-3.5 text-left md:grid-cols-4 md:gap-x-10">
                  <span className="font-sans text-[14px] text-muted-foreground">{line.verb}</span>
                  <span className="md:col-span-3">
                    <span className="underline decoration-foreground/30 decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-foreground group-data-popup-open:decoration-foreground">{line.name}</span> {line.rest}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={28} className={`${styles.card} w-[340px] max-w-none rounded-none border border-foreground/25 p-0 text-foreground transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none`}>
                  <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden">
                    {line.picture}
                  </div>
                  <p className={`${styles.newsreader} border-t border-foreground/15 px-4 py-3 text-[15px] leading-snug text-pretty`}>{line.note}</p>
                </TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>
    </TooltipProvider>
  );
}
