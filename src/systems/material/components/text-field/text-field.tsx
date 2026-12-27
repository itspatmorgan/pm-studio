import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../../libraries/class-names';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'placeholder'> {
  /** Sits in the field until there's text, then moves to its edge. */
  label: string;
  /** A short hint below the field. */
  supportingText?: string;
  /** What's wrong, in place of the hint. */
  error?: string;
  /** Room for this many lines, for a longer answer. It grows as they're filled. */
  rows?: number;
  /** An action at the end of the field, such as a text Button or an IconButton. */
  trailing?: ReactNode;
}

// From md.comp.outlined-text-field. The outline is a fieldset and the gap for the label is its legend, so the field
// works on any background.
/** Material's outlined text field. */
export function TextField({ label, supportingText, error, trailing, rows, className, id, ...props }: TextFieldProps) {
  const ownId = useId();
  const fieldId = id ?? ownId;
  const note = error ?? supportingText;
  // One field either way. A textarea takes the same props the field uses.
  const Field = (rows ? 'textarea' : 'input') as 'input';
  return (
    <div className={cn('group min-w-0', className)}>
      <div className={cn('relative flex items-center', !rows && 'h-14')}>
        <Field
          {...(rows && { rows })}
          id={fieldId}
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${fieldId}-note` : undefined}
          className={cn(
            'peer h-full w-full min-w-0 flex-1 bg-transparent px-4 text-body-large text-on-surface caret-primary outline-none disabled:text-on-surface/38',
            rows && 'field-sizing-content resize-none py-4',
            error && 'caret-error',
          )}
          {...props}
        />
        <label
          htmlFor={fieldId}
          className={cn(
            'pointer-events-none absolute top-0 left-4 max-w-[calc(100%-32px)] origin-top-left -translate-y-2 truncate text-body-small transition-[translate,font-size,line-height] duration-(--duration-spatial-fast) ease-spatial-fast peer-placeholder-shown:translate-y-4 peer-placeholder-shown:text-body-large peer-focus:-translate-y-2 peer-focus:text-body-small peer-disabled:opacity-38',
            error ? 'text-error' : 'text-on-surface-variant peer-focus:text-primary',
          )}
        >
          {label}
        </label>
        <fieldset
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 -top-2 bottom-0 rounded-xs border px-3 peer-focus:border-3 peer-focus:px-2.5 peer-disabled:opacity-12 [&>legend]:max-w-full peer-placeholder-shown:[&>legend]:max-w-0 peer-focus:[&>legend]:max-w-full',
            error ? 'border-error' : 'border-outline peer-hover:border-on-surface peer-focus:border-primary',
          )}
        >
          <legend className="invisible h-4 overflow-hidden whitespace-nowrap text-body-small">
            <span className="px-1">{label}</span>
          </legend>
        </fieldset>
        {trailing && <div className="relative shrink-0 pr-2">{trailing}</div>}
      </div>
      {note && (
        <p id={`${fieldId}-note`} className={cn('px-4 pt-1 text-body-small', error ? 'text-error' : 'text-on-surface-variant')}>
          {note}
        </p>
      )}
    </div>
  );
}
