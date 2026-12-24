import { useContext, useRef } from 'react';
import { Still, useDark } from '../hooks';
import PatternCanvas from './PatternCanvas';
import type { PatternVisual } from './visual';

interface Props {
  /** Which pattern, its seed and settings: an article's `visual`, or any pattern the page wants. */
  visual: Pick<PatternVisual, 'pattern' | 'seed' | 'settings'>;
  /** Paper and ink in place of the theme's, per mode, for a pattern set on another surface. */
  colors?: { dark?: { bg?: string; ink?: string }; light?: { bg?: string; ink?: string } };
  /** Frames per second to aim for; 30 suits a pattern behind content. */
  fps?: number;
  /** Plays the pattern's motion. Reduced motion always holds the still. */
  motion?: boolean;
  /** Follows the pointer. */
  pointer?: boolean;
  className?: string;
}

/**
 * A pattern anywhere on a page: it fills its positioned parent and follows the page's light or dark mode.
 * Article art, the Studio feed tile and any section background use it.
 */
export function PatternArt({ visual, colors, fps, motion = true, pointer = true, className }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const still = useContext(Still);
  return (
    <div ref={root} aria-hidden="true" className={className} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <PatternCanvas pattern={visual.pattern} seed={visual.seed} settings={visual.settings} theme={dark ? 'dark' : 'light'} colors={dark ? colors?.dark : colors?.light} fps={fps} motion={motion && !still} pointer={pointer && !still} />
    </div>
  );
}
