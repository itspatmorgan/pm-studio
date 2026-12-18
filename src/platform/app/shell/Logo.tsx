// The app's mark, shown at the top of the rail. It is filled with the current text colour, so it is dark
// in light mode and light in dark mode with nothing to switch. To use your own, replace the shapes below
// (and the boxed SVGs in public/favicon.svg, favicon.ico and apple-touch-icon.png). Keep this rail mark unboxed.
// PM Studio: Patrick's four-pixel mark (a braille P), from the Website system's Logo, in place of Design Studio's.
// On the rail it is also the section navigation's toggle (MainNav.tsx). Given a `toggle` direction, hovering or
// focusing the button around it (a `group/mark`) moves the pixels into a chevron that points the way the
// navigation will go, as itspatmorgan.com's sidebar mark does: `<` to hide it, `>` to show it.
import type { SVGProps } from 'react';
import { cn } from '#studio/runtime';

type LogoProps = SVGProps<SVGSVGElement> & { toggle?: 'collapse' | 'expand' };

// One pixel's resting place and, for each direction, where it moves (in the mark's 7-unit grid) or whether it fades.
const PIXELS = [
  {
    x: 8,
    y: 4.5,
    collapse: 'group-hover/mark:translate-x-[7px] group-focus-visible/mark:translate-x-[7px]',
    expand: '',
  },
  {
    x: 15,
    y: 4.5,
    collapse:
      'group-hover/mark:translate-x-[-7px] group-hover/mark:translate-y-[7px] group-focus-visible/mark:translate-x-[-7px] group-focus-visible/mark:translate-y-[7px]',
    expand: 'group-hover/mark:translate-y-[7px] group-focus-visible/mark:translate-y-[7px]',
  },
  {
    x: 8,
    y: 11.5,
    collapse:
      'group-hover/mark:translate-x-[7px] group-hover/mark:translate-y-[7px] group-focus-visible/mark:translate-x-[7px] group-focus-visible/mark:translate-y-[7px]',
    expand: 'group-hover/mark:translate-y-[7px] group-focus-visible/mark:translate-y-[7px]',
  },
  {
    x: 8,
    y: 18.5,
    collapse: 'group-hover/mark:opacity-0 group-focus-visible/mark:opacity-0',
    expand: 'group-hover/mark:opacity-0 group-focus-visible/mark:opacity-0',
  },
] as const;

export function Logo({ toggle, ...props }: LogoProps) {
  return (
    <svg viewBox='8 4.5 12 19' fill='currentColor' aria-hidden='true' {...props}>
      {PIXELS.map(p => (
        <rect
          key={`${p.x}-${p.y}`}
          x={p.x}
          y={p.y}
          width='5'
          height='5'
          rx='0.6'
          className={cn(
            toggle && [
              'transition-[translate,opacity] duration-[220ms,180ms] ease-[cubic-bezier(0.16,1,0.3,1),ease] motion-reduce:transition-none',
              p[toggle],
            ],
          )}
        />
      ))}
    </svg>
  );
}
