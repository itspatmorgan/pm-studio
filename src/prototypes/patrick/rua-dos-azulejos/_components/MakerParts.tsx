// What Maker's tabs are laid out with. Measures are Material's: a list row has a 56px picture 16px from its words, a
// section is 24px from the next, and everything lines up 20px in from the sheet's edge.
import { Children, type ReactNode } from 'react';
import { Checkbox } from '@/systems/material/components/checkbox';
import { cn } from '@/systems/material/libraries/class-names';

export const PICTURE = 'w-14 shrink-0 rounded-sm bg-surface-container-highest object-cover';

export function Note({ isAlert, children }: { isAlert?: boolean; children: ReactNode }) {
  return (
    <p role={isAlert ? 'alert' : 'status'} className={cn('text-body-medium', isAlert ? 'text-error' : 'text-on-surface-variant')}>
      {children}
    </p>
  );
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-title-small text-on-surface-variant">{title}</h3>
        {action && <div className="-my-2.5">{action}</div>}
      </div>
      {children}
    </section>
  );
}

interface RowProps {
  /** Makes it one to pick. */
  check?: { isChecked: boolean; isBusy: boolean; onChange: () => void };
  picture?: ReactNode;
  title: string;
  /** What it asks for beyond its title. */
  asks?: string;
  status?: string;
  isAlert?: boolean;
  /** Its buttons. */
  children?: ReactNode;
}

/** One item in a list. On a phone, two buttons or more go under the words, in line with them. */
export function Row({ check, picture, title, asks, status, isAlert, children }: RowProps) {
  const isCrowded = Children.toArray(children).length > 1;
  const about = (
    <>
      {picture}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body-large text-on-surface">{title}</span>
        {asks && <span className="line-clamp-2 text-body-medium text-on-surface-variant">{asks}</span>}
        {status && (
          <span role={isAlert ? 'alert' : undefined} className={cn('text-body-medium', isAlert ? 'text-error' : 'text-on-surface-variant')}>
            {status}
          </span>
        )}
      </span>
    </>
  );
  return (
    <li className={cn('flex min-h-[72px] items-center gap-x-4 py-2', isCrowded && 'max-[599px]:flex-wrap')}>
      {check ? (
        <label className={cn('flex min-w-0 flex-1 items-center gap-4', !check.isBusy && 'cursor-pointer')}>
          {/* Its box lines up with the sheet's edge, not its target. */}
          <Checkbox checked={check.isChecked} disabled={check.isBusy} onCheckedChange={check.onChange} className="-mx-[11px]" />
          {about}
        </label>
      ) : (
        about
      )}
      <span className={cn('flex shrink-0 items-center gap-2', isCrowded && 'max-[599px]:w-full max-[599px]:pt-2', isCrowded && picture && 'max-[599px]:pl-[72px]')}>
        {children}
      </span>
    </li>
  );
}
