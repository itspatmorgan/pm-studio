import type { ReactNode } from 'react';
import { Mark } from '@/systems/uads/components/mark';
import { MailButton, ThemeToggle } from '@/systems/uads/components/site-shell';

/** The end of the site's running head, with a mark between the envelope and the light. */
export function Head({ mode, className = '', children }: { mode: 'light' | 'dark'; /** On the mark's button. */ className?: string; children: ReactNode }) {
  const square = 'grid! w-16 shrink-0 place-items-center border-l border-(--line)';
  return (
    <div data-color-mode={mode} style={{ colorScheme: mode }} className="paper-theme flex h-16 border border-(--line) bg-background text-foreground">
      <span className="grid w-16 place-items-center border-r border-(--line)"><Mark framed={false} className="size-10" /></span>
      <span className="flex-1" />
      <MailButton href="mailto:pm@itspatmorgan.com" className={square} />
      <button type="button" aria-label="See this page in Design Studio" className={`${square} ${className}`}>{children}</button>
      <ThemeToggle className={square} />
    </div>
  );
}

/** An app's icon, on paper or at night whatever the page is. */
export const Tile = ({ dark, children }: { dark?: boolean; children: ReactNode }) => (
  <span className={`flex size-24 items-center justify-center rounded-[22%] ${dark ? 'bg-[#1b1510] text-[#f4eee4]' : 'border border-black/10 bg-[#fdfcf9] text-[#1b1510]'}`}>{children}</span>
);
