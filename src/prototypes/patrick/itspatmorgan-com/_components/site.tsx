import type { ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { usePortalContainer } from '#studio/runtime';
import { EssaysProvider } from '@/systems/uads/components/essay-timeline';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { UadsProvider, type UadsLink } from '@/systems/uads/components/provider';
import { SiteShell } from '@/systems/uads/components/site-shell';
import { DESIGNED } from '../_data/site';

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

type Place = 'home' | 'work' | 'design-studio' | 'writing' | 'principles' | 'about' | 'colophon' | 'links' | 'not-found';

export function Site({ in: current, view = current, children }: { in: Place; /** The view it was designed in, when that isn't its place's own. */ view?: keyof typeof DESIGNED; children: ReactNode }) {
  return (
    <UadsProvider link={studioLink} portal={usePortalContainer()}>
      <EssaysProvider essays={usePublishedEssays()}>
        <SiteShell home="home" pages={pages} current={current} colophon="more-pages/colophon" tool="design-studio" designed={DESIGNED[view]}>
          {children}
        </SiteShell>
      </EssaysProvider>
    </UadsProvider>
  );
}

