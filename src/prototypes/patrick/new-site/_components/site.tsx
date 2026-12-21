import type { ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { usePortalContainer } from '#studio/runtime';
import { EssaysProvider } from '@/systems/uads/components/essay-timeline';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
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

export function Site({ in: current, children }: { in: 'home' | 'work' | 'design-studio' | 'writing' | 'principles' | 'about' | 'colophon' | 'links' | 'not-found'; children: ReactNode }) {
  return (
    <UadsProvider link={studioLink} portal={usePortalContainer()}>
      <EssaysProvider essays={usePublishedEssays()}>
        <SiteShell home="home" pages={pages} current={current} colophon="more-pages/colophon">
          {children}
        </SiteShell>
      </EssaysProvider>
    </UadsProvider>
  );
}

