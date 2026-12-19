import type { ReactNode } from 'react';
import { StudioCard } from '@/systems/website/components/design-studio';
import { SublimeCard } from '@/systems/website/components/sublime';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/website/components/tooltip';
import { Art } from './art';
import { newsletter } from './content';
import rua from '../assets/live/rua.webp';
import styles from './wow.module.css';

// What he does now, in four parallel lines. Each names the thing itself: hover or focus shows it,
// moving, and a press goes to its part of the page. Touch has no hover, so there a tap just goes. The picture
// opens clear of its line, so the sentence stays readable.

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
    name: 'experiments',
    rest: 'in it',
    note: 'A street, an engine, some type.',
    picture: (
      <div className="grid size-full grid-cols-[1.7fr_1fr] gap-px bg-foreground/15">
        <img src={rua} alt="" className="size-full object-cover" />
        <div className="grid grid-rows-2 gap-px">
          <div className="relative">
            <Art visual={{ pattern: 'harmonograph', seed: 164 }} fps={30} pointer={false} />
          </div>
          <div className="flex items-center justify-center bg-background font-pixel text-[26px] leading-none">Aa</div>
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
      <div className={`${styles.newsreader} mt-10 text-[1.125rem] leading-[1.3] sm:text-[1.3125rem] md:mt-12 lg:text-[1.5rem]`}>
        <ul className="border-t border-foreground/15">
          {lines.map(line => (
            <li key={line.id} className="grid grid-cols-[4.75rem_minmax(0,1fr)] border-b border-foreground/15 py-2.5 md:grid-cols-[7.5rem_minmax(0,1fr)]">
              <span className="text-muted-foreground italic">{line.verb}</span>
              <span>
                <Tooltip>
                  <TooltipTrigger onClick={() => go(line.id)} className="cursor-pointer text-left underline decoration-foreground/30 decoration-1 underline-offset-[5px] transition-colors hover:decoration-foreground data-popup-open:decoration-foreground">
                    {line.name}
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={190} className="w-[340px] max-w-none rounded-none border border-foreground/15 bg-background p-0 text-foreground shadow-xl transition-[opacity,transform] duration-200 ease-out data-ending-style:opacity-0 data-starting-style:-translate-x-1.5 data-starting-style:opacity-0 motion-reduce:transition-none">
                    <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden">
                      {line.picture}
                    </div>
                    <p className={`${styles.newsreader} border-t border-foreground/15 px-4 py-3 text-[15px] leading-snug text-pretty`}>{line.note}</p>
                  </TooltipContent>
                </Tooltip>{' '}
                {line.rest}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-sans text-[13px] leading-relaxed text-pretty text-muted-foreground">Before: JupiterOne, Signal Sciences, Tenable, American Express</p>
      </div>
    </TooltipProvider>
  );
}
