import type { ReactNode } from 'react';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import type { Sheet } from '@/systems/uads/components/ink';
import { paper } from './Banner';
import { FeaturedCard } from './FeaturedCard';
import { Window } from './Window';

// The three cards that show the real thing. Only the paper, the mark, the words and what's in the window change: the window is always
// the same size in the same place, with the same thread behind it.

export function WindowCard({ on, mark, title, line, children }: {
  on: Sheet['id'];
  mark: ReactNode;
  title: ReactNode;
  line: ReactNode;
  /** What's open in the window. */
  children: ReactNode;
}) {
  const sheet = paper(on);
  const ink = { bg: sheet.bg, ink: sheet.line };
  return (
    <FeaturedCard on={on} mark={mark} title={title} line={line} words={540}>
      <div className="absolute -top-[420px] left-[342px] size-[1080px]"><PatternArt visual={{ pattern: 'harmonograph', seed: 522, settings: { weight: 0.6, ink: 0.6 } }} colors={{ light: ink, dark: ink }} motion={false} pointer={false} /></div>
      <Window className="top-[72px] left-[590px] w-[1000px]">{children}</Window>
    </FeaturedCard>
  );
}
