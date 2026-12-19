import { useEffect, useRef } from 'react';
import { HugeiconsIcon, PauseIcon, PlayIcon } from '@/systems/website/libraries/icons';

// Where a figure is in what it's telling: one line about what's on screen now, over a short bar with a segment for each step.
// The current segment fills as its step plays, and a press on any goes to it. `through` is read every frame while it
// runs, so the figure keeps its own time.

export function Story({ lines, at, through, running, onPick, playing, onToggle, label }: { lines: string[]; at: number; through: () => number; running: boolean; onPick: (i: number) => void; playing?: boolean; onToggle?: () => void; label: string }) {
  const bar = useRef<HTMLOListElement>(null);
  const read = useRef(through);
  useEffect(() => {
    read.current = through;
  });
  useEffect(() => {
    let raf = 0;
    const tell = () => {
      bar.current?.style.setProperty('--through', String(Math.max(0, Math.min(1, read.current()))));
      if (running) raf = requestAnimationFrame(tell);
    };
    tell();
    return () => cancelAnimationFrame(raf);
  }, [at, running]);
  return (
    <div className="text-[14px] leading-relaxed">
      {/* Every line takes the room of the longest, so nothing moves as they change. */}
      <div className="grid items-end">
        {lines.map((line, i) => (
          <p key={line} aria-hidden={i !== at} className={`col-start-1 row-start-1 max-w-[34ch] text-pretty transition-opacity duration-300 motion-reduce:transition-none ${i === at ? '' : 'opacity-0'}`}>
            {line}
          </p>
        ))}
      </div>
      {/* The bars and the button end on the figure's bottom edge, so the room around them for pressing hangs below it. */}
      <div className="mt-1.5 flex items-end gap-3">
        <ol ref={bar} className="-mb-3 flex gap-1">
          {lines.map((line, i) => (
            <li key={line} className="w-7">
              <button type="button" aria-label={line} aria-current={i === at ? 'step' : undefined} onClick={() => onPick(i)} className="group/step block w-full cursor-pointer py-3">
                <span className="relative block h-[3px] bg-foreground/15 transition-colors group-hover/step:bg-foreground/35">
                  <span className={`absolute inset-0 origin-left bg-foreground ${i < at ? '' : i === at ? 'scale-x-(--through)' : 'scale-x-0'}`} />
                </span>
              </button>
            </li>
          ))}
        </ol>
        {onToggle && (
          <button type="button" onClick={onToggle} aria-label={`${playing ? 'Pause' : 'Play'}: ${label}`} className="-m-2 -mb-2.5 block cursor-pointer p-2 text-muted-foreground transition-colors hover:text-foreground">
            <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
