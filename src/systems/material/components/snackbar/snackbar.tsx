import type { ReactNode } from 'react';
import { cn } from '../../libraries/class-names';

interface SnackbarProps {
  /** What just happened, in one short sentence. */
  children: ReactNode;
  /** One thing to do about it, such as Undo. */
  action?: { label: string; onClick: () => void };
  className?: string;
}

// From md.comp.snackbar: 48px tall in the inverse surface, with extra-small corners at elevation 3.
/** Says what just happened, for a moment, with a way to take it back. The page decides where it shows and for how long. */
export function Snackbar({ children, action, className }: SnackbarProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex min-h-12 max-w-full items-center gap-1 rounded-xs bg-inverse-surface py-1 pl-4 text-body-medium text-inverse-on-surface shadow-3',
        action ? 'pr-2' : 'pr-4',
        className,
      )}
    >
      <span className="min-w-0 flex-1 py-2">{children}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="state-layer h-10 shrink-0 cursor-pointer rounded-full px-3 text-label-large text-inverse-primary"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
