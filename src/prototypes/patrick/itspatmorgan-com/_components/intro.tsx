import type { ReactNode } from 'react';
import { useEssays } from '@/systems/uads/components/essay-timeline';
import { inks } from '@/systems/uads/components/ink';
import { roomPicture } from '@/systems/uads/components/listening-room';
import { Mark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { Note, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/uads/components/tooltip';
import { Product } from '@/systems/uads/components/work-card';
import rua from '../assets/rua.webp';
import styles from './site.module.css';
import { body, listed, nameLink } from '@/systems/uads/components/type';

// What he does now, in four rows set as everything else on the page is: its name, then what it says about him to someone hiring: a job, an
// open-source project, work of his own, and an audience. The note under each picture goes one step further, and never repeats the row. Hover
// shows it, moving, in a picture that follows the cursor, and a press goes to its part of the page. Touch has no hover, so there a
// tap just goes.

type Line = { id: string; name: string; says: string; note: ReactNode; picture: ReactNode };

/** How many essays he's published, as the page has them. */
const EssayCount = () => <>{useEssays().length}</>;

const lines: Line[] = [
  {
    id: 'work',
    name: 'Sublime Security',
    says: 'My day job, leading design for AI agents',
    note: 'ADÉ writes the rules that stop new email attacks. I design how security teams stay in control of it.',
    picture: <Product of="sublime-agents" />,
  },
  {
    id: 'design-studio',
    name: 'Design Studio',
    says: 'My open-source project, with 200+ stars on GitHub',
    note: 'A place for product teams to prototype with AI, in their own design system. It began as a tool for Sublime’s team.',
    picture: <Product of="design-studio" />,
  },
  {
    id: 'projects',
    name: 'Independent projects',
    says: 'Creative work I design and build on my own time',
    note: 'Four to try: an illustrated street in Lisbon, a room that music takes somewhere else, a generative art tool and two logos that move.',
    picture: (
      <div className="grid size-full grid-cols-[1.7fr_1fr] gap-px bg-(--line)">
        <div className="grid min-h-0 grid-rows-2 gap-px">
          <img src={rua} alt="" className="size-full min-h-0 object-cover" />
          <img src={roomPicture} alt="" className="size-full min-h-0 object-cover" />
        </div>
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
    says: 'My newsletter on design and AI, with 7,800+ readers',
    note: <>I’ve written <EssayCount /> essays since 2022, on how AI is changing design and what it takes to keep making things.</>,
    picture: (
      <div className="grid size-full grid-cols-2 gap-px bg-(--line)">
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

export function Intro({ go }: { go: (id: string) => void }) {
  return (
    <TooltipProvider delay={90}>
      <div className="h-full">
        <ul className={`${styles.rows} flex h-full flex-col`}>
          {lines.map(line => (
            <li key={line.id} className="flex-1 border-b border-(--line) first:border-t">
              <Tooltip trackCursorAxis="both">
                <TooltipTrigger onClick={() => go(line.id)} className="group grid h-full w-full cursor-pointer content-center items-baseline gap-x-10 gap-y-1 py-4 text-left md:grid-cols-8">
                  <span className={`${listed} md:col-span-3`}>
                    <span className={`${nameLink} group-data-popup-open:decoration-foreground`}>{line.name}</span>
                  </span>
                  <span className={`${body} md:col-span-5`}>{line.says}</span>
                </TooltipTrigger>
                <TooltipContent card side="right" sideOffset={28} className="w-[340px]">
                  <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden">
                    {line.picture}
                  </div>
                  <Note>{line.note}</Note>
                </TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>
    </TooltipProvider>
  );
}
