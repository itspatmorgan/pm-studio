import type { ReactNode } from 'react';
import { DemoStart } from '@unknown-arts/kit/case-study/ProjectCardStage';
import SublimeCard from '@itspatmorgan/personal/sublime/SublimeCard';
import QueryCard from '@itspatmorgan/personal/query-builder/QueryCard';
import ExpansionCard from '@itspatmorgan/personal/expansion/ExpansionCard';
import StudioCard from '@itspatmorgan/personal/design-studio/StudioCard';
import { Cast } from '../hatch';

// A case study at a glance: the product itself, at work for a moment, on the shadow a drawing casts.

const products = { 'sublime-agents': () => <SublimeCard />, 'query-language': () => <QueryCard />, expansion: () => <ExpansionCard />, 'design-studio': () => <StudioCard size="card" /> } satisfies Record<string, () => ReactNode>;
export type Work = keyof typeof products;

/** The product alone, for something that frames it itself, and casts the shadow if there is one. */
export function Product({ of }: { of: Work }) {
  return (
    <div className="pc-flat absolute inset-0 overflow-hidden" inert aria-hidden="true">
      {products[of]()}
    </div>
  );
}

/** A case study's own card, playing as it arrives. It starts on its first frame, which is how the page's HTML draws it, so a card
 *  already on screen as the page opens plays forward from what's shown rather than jumping back to begin. */
export function WorkCard({ of }: { of: Work }) {
  return (
    <div className="relative">
      <Cast hatch="diagonal" />
      {/* The cards are drawn at 16 by 9, so this is too, with its edge laid over them. */}
      <div data-project-card className="relative bg-background aspect-[16/9] overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:border after:border-(--line)">
        <DemoStart.Provider value="first">
          <Product of={of} />
        </DemoStart.Provider>
      </div>
    </div>
  );
}
