import { useEffect, useRef, useState } from 'react';
import type { Prototype } from '#studio/data';
import { cn } from '#studio/runtime';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { Live } from './shared.tsx';
import type { Visual, VisualVersion } from './visuals.ts';

// One version drawn to fit a box at its true shape. Thumbnails take no input, and a moving one plays while it's pointed at; the stage is
// `interactive`, so the visual can be hovered, played and picked apart with an element selector to point an agent at one part of it.
export function Fitted({
  visual,
  version,
  proto,
  box,
  still,
  interactive = false,
  at = version.format,
  className,
}: {
  visual: Visual;
  version: VisualVersion;
  proto: Prototype;
  box: { width: number; height: number };
  still: boolean;
  interactive?: boolean;
  /** The format it's drawn at: its first, or one of its others (useFormat), asked for in the view's address. */
  at?: FormatId;
  className?: string;
}) {
  const format = FORMATS[at];
  const scale = Math.min(box.width / format.width, box.height / format.height);
  const item = proto.artifacts.find(a => a.studioId === version.studioId);
  const width = Math.max(0, format.width * scale);
  const height = Math.max(0, format.height * scale);
  // Resting on it plays it. Passing over it doesn't start anything.
  const [pointed, setPointed] = useState(false);
  const rest = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const plays = still && version.still !== undefined;
  return (
    <div
      onPointerEnter={plays ? () => (rest.current = window.setTimeout(setPointed, 200, true)) : undefined}
      onPointerLeave={plays ? () => (window.clearTimeout(rest.current), setPointed(false)) : undefined}
      className={cn('shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/[0.07]', className)}
      style={{ width, height }}
    >
      {item && width > 0 && (
        <Live
          visual={visual}
          version={version}
          origin={{ proto, item }}
          width={width}
          height={height}
          still={still && !pointed}
          interactive={interactive}
          at={at}
        />
      )}
    </div>
  );
}
