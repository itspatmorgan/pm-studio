import { useEffect, useRef, type ReactNode } from 'react';
import SublimeCard from '@itspatmorgan/personal/sublime/SublimeCard';
import QueryCard from '@itspatmorgan/personal/query-builder/QueryCard';
import ExpansionCard from '@itspatmorgan/personal/expansion/ExpansionCard';
import StudioCard from '@itspatmorgan/personal/design-studio/StudioCard';
import { Cast } from '../hatch';

// A case study at a glance: the product itself, at work for a moment, on the shadow a drawing casts.

const products = { 'sublime-agents': () => <SublimeCard />, 'query-language': () => <QueryCard />, expansion: () => <ExpansionCard />, 'design-studio': () => <StudioCard size="card" /> } satisfies Record<string, () => ReactNode>;
export type Work = keyof typeof products;

/** The product alone, for something that frames it itself. */
export function Product({ of }: { of: Work }) {
  return (
    <div className="absolute inset-0 overflow-hidden" inert aria-hidden="true">
      {products[of]()}
    </div>
  );
}

/** A case study's own card, playing as it arrives. */
export function WorkCard({ of }: { of: Work }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dispatchEvent(new MouseEvent('mouseenter'));
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="relative">
      <Cast hatch="diagonal" />
      {/* The cards are drawn at 16 by 9, so this is too, with its edge laid over them. */}
      <div ref={ref} data-project-card className="texture-bg relative aspect-[16/9] overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:border after:border-(--line)">
        <Product of={of} />
      </div>
    </div>
  );
}
