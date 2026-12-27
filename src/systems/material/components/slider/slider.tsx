import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '../../libraries/class-names';

interface SliderProps extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'value' | 'min' | 'max'> {
  value: number;
  min?: number;
  max?: number;
  /** The measures across the slider, in pixels. Left alone, they're Google's extra small. */
  track?: number;
  handle?: number;
  /** The clear space on either side of the handle. */
  gap?: number;
  /** Vertical runs from the bottom up. */
  orientation?: 'horizontal' | 'vertical';
}

// From md.comp.slider: a handle 4px wide, and a 4px stop at the end of the track with 4px around it. The defaults below are
// its extra small size.
const HANDLE = 4;
const STOP = 4;

/** Picks a value along a range. It's a native range input, so give it an aria-label or put it in a <label>. */
export function Slider({ value, min = 0, max = 1, track = 16, handle = 44, gap = 6, orientation = 'horizontal', className, ...props }: SliderProps) {
  const at = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
  const vertical = orientation === 'vertical';
  // Where the handle starts. Everything is measured along the slider, so upright only turns the writing direction.
  const start = `(100% - ${HANDLE}px) * ${at}`;
  const line: CSSProperties = { insetBlock: `calc(50% - ${track / 2}px)` };
  const outer = track / 2;
  const inner = Math.min(2, outer);
  return (
    <span
      className={cn(
        'group relative inline-block shrink-0 has-disabled:opacity-38',
        vertical ? 'h-28' : 'w-28',
        className,
      )}
      style={{ blockSize: handle, ...(vertical && { writingMode: 'vertical-lr', direction: 'rtl' }) }}
    >
      <span
        aria-hidden
        className="absolute bg-primary"
        style={{
          ...line,
          insetInlineStart: 0,
          inlineSize: `max(0px, calc(${start} - ${gap}px))`,
          borderStartStartRadius: outer,
          borderEndStartRadius: outer,
          borderStartEndRadius: inner,
          borderEndEndRadius: inner,
        }}
      />
      <span
        aria-hidden
        className="absolute flex items-center justify-end overflow-hidden bg-secondary-container"
        style={{
          ...line,
          insetInlineStart: `calc(${start} + ${HANDLE + gap}px)`,
          insetInlineEnd: 0,
          borderStartStartRadius: inner,
          borderEndStartRadius: inner,
          borderStartEndRadius: outer,
          borderEndEndRadius: outer,
        }}
      >
        {track >= STOP * 3 && <span className="size-1 shrink-0 rounded-full bg-primary" style={{ marginInlineEnd: STOP }} />}
      </span>
      <span
        aria-hidden
        className="absolute rounded-full bg-primary outline-secondary group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-2"
        style={{ insetBlock: 0, insetInlineStart: `calc(${start})`, inlineSize: HANDLE }}
      />
      {/* The real control, over the drawing. Its thumb is the handle's width, so a press lands where it's drawn. */}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default [&::-moz-range-thumb]:size-1 [&::-webkit-slider-thumb]:size-1 [&::-webkit-slider-thumb]:appearance-none"
        style={vertical ? { writingMode: 'vertical-lr', direction: 'rtl' } : undefined}
        {...props}
      />
    </span>
  );
}
