import type { ReactNode } from 'react';
import { Frame, type FormatId } from '@module/visuals';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { StudioMark } from '@/systems/uads/components/mark';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';
import board from '../assets/review-board.jpg';
import inbox from '../assets/inbox.jpg';
import overviewApp from '../assets/overview-app.jpg';
import overviewWebsite from '../assets/overview-website.jpg';
import { MarkWindow } from './MarkWindow';
import { THREAD } from './RepositoryCard';

// The product's name and what it is, beside the product: Design Studio itself, open on its sample work, in a window as the site draws them, square and in hairlines. The colors are written here because the picture is one file for light and dark.

const LINE = 'An open-source prototype sandbox for designers and product managers who build with agents.';

// What the window is open on, and how wide the window is drawn beside the name, so each reads at the size of a link preview.
const SCREENS = {
  board: { image: board, width: 760 },
  inbox: { image: inbox, width: 1020 },
  overviewApp: { image: overviewApp, width: 760 },
  overviewWebsite: { image: overviewWebsite, width: 760 },
};

function Window({ image, width, className = '' }: { image: string; width?: number; className?: string }) {
  return (
    <div className={`absolute border border-[#4a3726]/45 bg-white ${className}`} style={{ width }}>
      <div className="flex h-9 items-center gap-2 border-b border-[#4a3726]/30 bg-[#faf8f4] px-4">{[0, 1, 2].map(i => <i key={i} className="size-2.5 border border-[#4a3726]/50" />)}</div>
      <img src={image} alt="" className="block w-full" />
    </div>
  );
}

export function ProductCard({ layout, screen = 'board', format, line = LINE }: { layout: 'thread' | 'under'; screen?: keyof typeof SCREENS; format: FormatId; /** What's said under the name. */ line?: ReactNode }) {
  const colors = { bg: '#1b1510', ink: '#dccbad' };
  return (
    <Frame format={format} className="bg-[#faf8f4] text-[#1b1510]">
      {layout === 'under' ? (
        <div className="relative h-full">
          <div className="flex items-center justify-between px-16 pt-12">
            <p className={`${statement} -ml-4 flex items-center gap-2 text-[4.75rem] leading-none whitespace-nowrap`}><StudioMark label="" className="size-28" />Design Studio</p>
            <p className={`${serif} w-[470px] text-[1.625rem] leading-[1.35] text-[#4a3726]`}>{line}</p>
          </div>
          <Window image={SCREENS[screen].image} className="top-[200px] right-16 left-16" />
        </div>
      ) : (
        <div className="relative flex h-full">
          <div className="flex w-[540px] flex-col justify-between py-16 pl-16">
            <Still value><MarkWindow size={132} ground="#1b1510" ink="#dccbad" art={THREAD} /></Still>
            <div>
              <p className={`${statement} -ml-[0.03em] text-[4.75rem] leading-[1.06] whitespace-nowrap`}>Design Studio</p>
              <p className={`${serif} mt-5 text-[1.75rem] leading-[1.35] text-[#4a3726]`}>{line}</p>
            </div>
          </div>
          <div className="relative ml-14 min-w-0 flex-1 overflow-hidden bg-[#1b1510]">
            {/* The drawing's middle, where the thread is closest, is by the window's corner, since the window covers the rest. */}
            <div className="absolute -top-[420px] -left-[360px] size-[1080px]"><Still value><PatternArt visual={{ ...THREAD, settings: { weight: 0.6, ink: 0.85 } }} colors={{ light: colors, dark: colors }} motion={false} pointer={false} /></Still></div>
            <Window {...SCREENS[screen]} className="top-[88px] left-[72px]" />
          </div>
        </div>
      )}
    </Frame>
  );
}
