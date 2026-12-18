// The app's mark, shown at the top of the rail. It is filled with the current text colour, so it is dark
// in light mode and light in dark mode with nothing to switch. To use your own, replace the shapes below
// (and the boxed SVGs in public/favicon.svg, favicon.ico and apple-touch-icon.png). Keep this rail mark unboxed.
// PM Studio: Patrick's four-pixel mark (a braille P), from the Website system's Logo, in place of Design Studio's.
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    // overflow visible: its box is about 8.8px wide, and inside a composited layer (the immersive bar) the browser
    // snaps the clip to whole pixels, which cut the right-hand square short. The shapes stay inside the viewBox.
    <svg viewBox='8 4.5 12 19' fill='currentColor' overflow='visible' aria-hidden='true' {...props}>
      <rect x='8' y='4.5' width='5' height='5' rx='0.6' />
      <rect x='15' y='4.5' width='5' height='5' rx='0.6' />
      <rect x='8' y='11.5' width='5' height='5' rx='0.6' />
      <rect x='8' y='18.5' width='5' height='5' rx='0.6' />
    </svg>
  );
}
