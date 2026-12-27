import { cn } from '../../libraries/class-names';

interface LinearProgressProps {
  /** How far along, from 0 to 100. */
  value: number;
  /** What's being waited for, for screen readers. */
  label: string;
  className?: string;
}

// From md.comp.progress-indicator: a 4px bar and track with 4px between them, and a dot where it will finish.
/** How far along something is, when that's known. */
export function LinearProgress({ value, label, className }: LinearProgressProps) {
  const at = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(at)}
      className={cn('flex h-1 w-full gap-1 overflow-hidden', className)}
    >
      <span
        className="shrink-0 rounded-full bg-primary transition-[width] duration-(--duration-spatial-slow) ease-spatial-slow"
        style={{ width: `${at}%` }}
      />
      <span className="flex min-w-0 flex-1 justify-end rounded-full bg-secondary-container">
        <span className="size-1 shrink-0 rounded-full bg-primary" />
      </span>
    </div>
  );
}
