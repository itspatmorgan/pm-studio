import type { ReactNode } from 'react';
import type { Hatch } from '@/systems/uads/components/hatch';
import type { Sheet } from '@/systems/uads/components/ink';
import { FeaturedCard } from './FeaturedCard';
import { Texture } from './Texture';
import { Window } from './Window';

// The cards with the site's own backdrop: words on open paper, a hairline, and a hatched ground on the right that holds the window.
// Nothing back there to look at, so the eye goes to the name and then to the real thing.
export function BackdropCard({ on, hatch, mark, title, line, size, children }: { on: Sheet['id']; hatch: Hatch; mark: ReactNode; title: ReactNode; line: ReactNode; /** The title's size. */ size?: string; /** What's open in the window. */ children: ReactNode }) {
  return (
    <FeaturedCard on={on} mark={mark} title={title} line={line} words={560} size={size}>
      <Texture hatch={hatch} on={on} className={`absolute inset-y-0 right-0 left-[552px] border-l ${on === 'night' ? 'border-[#dccbad]/30' : 'border-[#4a3726]/35'}`} />
      <Window className="top-[72px] left-[624px] w-[1000px]">{children}</Window>
    </FeaturedCard>
  );
}
