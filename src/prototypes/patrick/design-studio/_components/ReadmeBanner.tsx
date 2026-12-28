import type { ReactNode } from 'react';
import { Frame } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';
import inbox from '../assets/inbox.jpg';
import inboxDark from '../assets/inbox-dark.jpg';
import { MarkWindow } from './MarkWindow';
import { THREAD } from './RepositoryCard';

// The picture at the top of the README on GitHub: the product's name, its headline, and the product. GitHub shows it about 890px wide and has a light
// and a dark page, so it's drawn in both, on the paper of each.

export const HEADLINE = 'The open‑source home for all your prototypes';

/** The words beside the product: the mark made of the thread, and the same thread behind the studio, open on a real screen. */
export function BesideBanner() {
  const colors = { bg: '#1b1510', ink: '#dccbad' };
  return (
    <Frame format="link-preview" className="bg-background text-foreground">
      <div className="relative flex h-full">
        <div className="flex w-[508px] shrink-0 flex-col justify-between py-16 pl-16">
          <Still value>
            <MarkWindow size={132} ground="#1b1510" ink="#dccbad" art={THREAD} className="dark:hidden" />
            <MarkWindow size={132} ground="#dccbad" ink="#4a3726" art={THREAD} className="hidden dark:block" />
          </Still>
          <div>
            <p className={`${statement} -ml-[0.03em] text-[4.75rem] leading-[1.06] whitespace-nowrap`}>Design Studio</p>
            <p className={`${serif} mt-5 text-[2rem] leading-[1.3] text-muted-foreground`}>The open‑source home<br />for all your prototypes</p>
          </div>
        </div>
        <div className="relative ml-14 min-w-0 flex-1 overflow-hidden bg-[#1b1510]">
          <div className="absolute -top-[420px] -left-[360px] size-[1080px]"><Still value><PatternArt visual={{ ...THREAD, settings: { weight: 0.6, ink: 0.85 } }} colors={{ light: colors, dark: colors }} motion={false} pointer={false} /></Still></div>
          <div className="absolute top-[88px] left-[72px] w-[1020px] border border-[#4a3726]/45 bg-[#faf8f4] dark:border-[#dccbad]/35 dark:bg-[#110d0a]">
            <div className="flex h-9 items-center gap-2 border-b border-[#4a3726]/30 px-4 dark:border-[#dccbad]/25">{[0, 1, 2].map(i => <i key={i} className="size-2.5 border border-[#4a3726]/50 dark:border-[#dccbad]/50" />)}</div>
            <img src={inbox} alt="" className="block w-full dark:hidden" />
            <img src={inboxDark} alt="" className="hidden w-full dark:block" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** The words over the product, centered, as a README reads from the top down. */
export function OverBanner({ children }: { children: ReactNode }) {
  return (
    <Frame format="link-preview" className="bg-background text-foreground">
      <div className="pt-12 text-center">
        <p className={`${statement} flex items-center justify-center text-[4rem] leading-none`}><StudioMark label="" className="-my-6 -ml-6 size-24" />Design Studio</p>
        <p className={`${serif} mt-4 text-[1.75rem] leading-[1.3] text-muted-foreground`}>{HEADLINE}</p>
      </div>
      {children}
    </Frame>
  );
}
