import { useContext } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { Inks } from './inks';

// The four-pixel mark on its tile. On the site it's drawn as everything else there is: sand, black and square corners. The
// explorations keep the mark as itspatmorgan.com has it today. Both pulse under the pointer.

export function BrandMark({ className = '' }: { className?: string }) {
  if (!useContext(Inks)) return <Logo className={className} />;
  const black = { fill: 'var(--brand-on-stock, #1b1510)' };
  return (
    <svg viewBox="0 0 28 28" role="img" aria-label="Patrick Morgan" className={`logo-root logo-cycle logo-trigger-self ${className}`}>
      <rect className="logo-bg" width="28" height="28" style={{ fill: 'var(--brand-stock, #dccbad)' }} />
      {[[8, 4.5], [15, 4.5], [8, 11.5], [8, 18.5]].map(([x, y], i) => (
        <rect key={i} className={`logo-pixel logo-pixel-${i + 1}`} x={x} y={y} width="5" height="5" style={black} />
      ))}
    </svg>
  );
}
