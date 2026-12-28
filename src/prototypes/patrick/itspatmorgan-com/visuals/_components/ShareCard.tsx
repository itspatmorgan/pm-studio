import type { ReactNode } from 'react';
import { Frame } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';

// A page's share card, the picture shown where its link is shared: on the page's paper, his mark and the page's address at the
// top, its title and one line at the foot, and beside them, ruled off in pen, what the page is about drawn as the page draws it.
// The home card is the portrait (share-cards/home).

export function ShareCard({ path, title, line, size = 'text-[5.75rem] leading-[0.95]', panel = 'w-[600px]', children }: {
  /** Its address on itspatmorgan.com, from the slash. */
  path: string;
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
            <p className={`${statement} -ml-1 ${size}`}>{title}</p>
            <p className={`${serif} mt-6 text-[1.75rem] leading-[1.25] italic text-muted-foreground`}>{line}</p>
          </div>
        </div>
        {/* A share card is a file, so its drawing holds one moment here too. */}
        <div inert className={`relative h-full shrink-0 overflow-hidden border-l border-(--pen) ${panel}`}><Still value>{children}</Still></div>
      </div>
    </Frame>
  );
}
