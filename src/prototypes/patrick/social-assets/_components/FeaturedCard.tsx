import type { ReactNode } from 'react';
import { Frame } from '@module/visuals';
import type { Sheet } from '@/systems/uads/components/ink';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';
import { paper } from './Banner';

// A card for LinkedIn's Featured section: what it opens, one short line, and a picture that runs off the right. It's shown about 364px
// wide, a third of its size, with LinkedIn's own title under it, so there are few words and they're large. The three are one set, each
// on its own paper, so they read as three places from across the row.

export function FeaturedCard({ on, mark, title, line, words = 560, size = '6.75rem', children }: {
  on: Sheet['id'];
  mark: ReactNode;
  title: ReactNode;
  line: ReactNode;
  /** How wide the words' side is. */
  words?: number;
  /** The title's size. */
  size?: string;
  children: ReactNode;
}) {
  const sheet = paper(on);
  return (
    <Frame format="link-preview" style={{ background: sheet.bg, color: sheet.words }}>
      <div inert className="absolute inset-0"><Still value>{children}</Still></div>
      <div className="relative flex h-full flex-col justify-between p-14" style={{ width: words }}>
        <div className="h-16">{mark}</div>
        <div>
          <p className={`${statement} -ml-[0.03em] leading-[1.06]`} style={{ fontSize: size }}>{title}</p>
          <p className={`${serif} mt-7 text-[2.375rem] leading-[1.25]`} style={{ color: sheet.dark ? sheet.line : '#4a3726' }}>{line}</p>
        </div>
      </div>
    </Frame>
  );
}
