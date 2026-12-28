import type { ReactNode } from 'react';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import type { Sheet } from '@/systems/uads/components/ink';
import { paper } from './Banner';
import { FeaturedCard } from './FeaturedCard';
import { Window } from './Window';

// The three cards that show the real thing. Only the paper, the mark, the words and what's in the window change: the window is always
// the same size in the same place, with a line drawing behind it: the thread, unless a card has its own.

/** One of UADS's patterns, in the inks of a card's paper. */
export function Pattern({ pattern, seed, settings, on, className }: { pattern: string; seed: number; settings?: Record<string, number>; on: Sheet['id']; className: string }) {
  const { bg, line } = paper(on);
  const ink = { bg, ink: line };
  return <div className={`absolute ${className}`}><PatternArt visual={{ pattern, seed, settings }} colors={{ light: ink, dark: ink }} motion={false} pointer={false} /></div>;
}

export function WindowCard({ on, mark, title, line, behind, children }: {
  on: Sheet['id'];
  mark: ReactNode;
  title: ReactNode;
  line: ReactNode;
  /** The drawing behind the window, placed on the card. Keep it clear of the words, which end at 520px. */
  behind?: ReactNode;
  /** What's open in the window. */
  children: ReactNode;
}) {
  return (
    <FeaturedCard on={on} mark={mark} title={title} line={line} words={540}>
      {behind ?? <Pattern pattern="harmonograph" seed={522} settings={{ weight: 0.6, ink: 0.6 }} on={on} className="-top-[420px] left-[342px] size-[1080px]" />}
      <Window className="top-[72px] left-[590px] w-[1000px]">{children}</Window>
    </FeaturedCard>
  );
}
