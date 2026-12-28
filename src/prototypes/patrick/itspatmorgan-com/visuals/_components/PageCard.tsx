import type { ReactNode } from 'react';
import { Frame } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';

// A page's share card, the picture shown where its link is shared: on the page's paper, his mark and the page's address at the top, the
// page's name and one line at the foot, set as the page sets them, and beside them, past a hairline, what the page is about
// drawn as the page draws it. The first cards are ShareCard's. The home card is the portrait (share-cards/home).

export function PageCard({ path, title, line, size = 'text-[5.75rem]', panel = 'w-[600px]', children }: {
  /** Its address on itspatmorgan.com, from the slash. */
  path: string;
  /** What the page is called: its name in the menu, or a product's logo. */
  title: ReactNode;
  line: ReactNode;
  /** The title's size, for a long one. */
  size?: string;
  /** The picture's side. */
  panel?: string;
  children: ReactNode;
}) {
  return (
    <Frame format="link-preview" className="bg-background text-foreground">
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col justify-between p-14">
          <p className="flex items-center gap-3.5 text-[1.375rem] text-muted-foreground"><Mark framed={false} className="size-8 text-foreground" />itspatmorgan.com{path}</p>
          <div>
            <p className={`${statement} -ml-[0.03em] leading-[1.12] ${size}`}>{title}</p>
            <p className={`${serif} mt-5 text-[1.75rem] leading-[1.35] text-balance text-muted-foreground`}>{line}</p>
          </div>
        </div>
        {/* A share card is a file, so its drawing holds one moment here too. */}
        <div inert className={`relative h-full shrink-0 overflow-hidden border-l border-(--line) ${panel}`}><Still value>{children}</Still></div>
      </div>
    </Frame>
  );
}
