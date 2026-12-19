import { useContext } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { Inks } from './inks';

// The four-pixel mark on its tile. On the site it's line work, as the drawings are: a hairline tile with square corners and no fill. The
// explorations keep the mark as itspatmorgan.com has it today. Both pulse under the pointer.

export function BrandMark({ className = '' }: { className?: string }) {
  if (!useContext(Inks)) return <Logo className={className} />;
  return (
    <svg viewBox="0 0 28 28" role="img" aria-label="Patrick Morgan" className={`logo-root logo-cycle logo-trigger-self ${className}`}>
      <rect x="0.5" y="0.5" width="27" height="27" fill="none" stroke="color-mix(in oklab, currentColor 28%, transparent)" vectorEffect="non-scaling-stroke" />
      {[[8, 4.5], [15, 4.5], [8, 11.5], [8, 18.5]].map(([x, y], i) => (
        <rect key={i} className={`logo-pixel logo-pixel-${i + 1}`} x={x} y={y} width="5" height="5" style={{ fill: 'currentColor' }} />
      ))}
    </svg>
  );
}
