import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../libraries/class-names';
import { Icon } from '../icon';

// From md.comp.icon-button, small.
const iconButtonVariants = cva(
  'state-layer inline-grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-[border-radius] duration-(--duration-spatial-fast) ease-spatial-fast active:rounded-sm disabled:pointer-events-none disabled:text-on-surface/38',
  {
    variants: {
      variant: {
        standard: 'text-on-surface-variant aria-pressed:text-primary',
        filled: 'bg-primary text-on-primary disabled:bg-on-surface/10',
        tonal: 'bg-secondary-container text-on-secondary-container disabled:bg-on-surface/10',
        outlined: 'border border-outline-variant text-on-surface-variant',
      },
    },
    defaultVariants: { variant: 'standard' },
  },
);

interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children'>, VariantProps<typeof iconButtonVariants> {
  /** The Material Symbol to show. */
  icon: string;
  /** What it does, for screen readers and the tooltip. */
  label: string;
}

/** An action shown only as an icon. */
export function IconButton({ icon, label, variant, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(iconButtonVariants({ variant }), className)}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}
