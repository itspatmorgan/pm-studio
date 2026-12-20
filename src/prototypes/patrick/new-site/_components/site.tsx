import type { ReactNode } from 'react';
import { SiteShell } from '@/systems/paper/components/site-shell';

// The places there are. Community sits inside About.
const pages = [
  { id: 'work', name: 'Work', to: 'work' },
  { id: 'design-studio', name: 'Design Studio', to: 'design-studio' },
  { id: 'writing', name: 'Writing', to: 'writing' },
  { id: 'principles', name: 'Principles', to: 'principles' },
  { id: 'about', name: 'About', to: 'about' },
];

export function Site({ in: current, children }: { in: 'home' | 'work' | 'design-studio' | 'writing' | 'principles' | 'about' | 'colophon'; children: ReactNode }) {
  return <SiteShell home="home" pages={pages} current={current} colophon="colophon">{children}</SiteShell>;
}

/** Where all of something is. */
export const more = 'text-[14px] underline decoration-foreground/25 underline-offset-[5px] hover:decoration-foreground';
