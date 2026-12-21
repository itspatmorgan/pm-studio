import type { ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { usePortalContainer } from '#studio/runtime';
import { UadsProvider, type UadsLink } from '@/systems/uads/components/provider';
import { SiteShell } from '@/systems/uads/components/site-shell';

// The places there are. Community sits inside About.
const pages = [
  { id: 'work', name: 'Work', to: 'work' },
  { id: 'design-studio', name: 'Design Studio', to: 'design-studio' },
  { id: 'writing', name: 'Writing', to: 'writing' },
  { id: 'principles', name: 'Principles', to: 'principles' },
  { id: 'about', name: 'About', to: 'about' },
];

// UADS imports nothing from Studio: the prototype hands it Studio's link between views and the themed element popups attach to.
const studioLink: UadsLink = props => <Link {...props} />;

export function Site({ in: current, children }: { in: 'home' | 'work' | 'design-studio' | 'writing' | 'principles' | 'about' | 'colophon'; children: ReactNode }) {
  return (
    <UadsProvider link={studioLink} portal={usePortalContainer()}>
      <SiteShell home="home" pages={pages} current={current} colophon="colophon">
        {children}
      </SiteShell>
    </UadsProvider>
  );
}

