import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../../libraries/class-names';
import { Icon } from '../icon';

// Sizes, colors and the squarer pressed shape are from md.comp.button, small and medium.
const buttonVariants = cva(
  'state-layer inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full transition-[border-radius,box-shadow] duration-(--duration-spatial-fast) ease-spatial-fast disabled:pointer-events-none',
  {
    variants: {
      variant: {
        filled: 'bg-primary text-on-primary hover:shadow-1',
        tonal: 'bg-secondary-container text-on-secondary-container hover:shadow-1',
        elevated: 'bg-surface-container-low text-primary shadow-1 hover:shadow-2',
        outlined: 'border border-outline-variant text-on-surface-variant',
        text: 'text-primary',
      },
      size: {
        small: 'h-10 px-4 text-label-large active:rounded-sm',
        medium: 'h-14 px-6 text-title-medium active:rounded-md',
      },
    },
    compoundVariants: [
      {
        variant: ['filled', 'tonal', 'elevated'],
        className: 'disabled:bg-on-surface/10 disabled:text-on-surface/38 disabled:shadow-none',
      },
      { variant: ['outlined', 'text'], className: 'disabled:text-on-surface/38' },
    ],
    defaultVariants: { variant: 'filled', size: 'small' },
  },
);

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** A Material Symbol before the label. */
  icon?: string;
}

/** Material's common button. It's a plain button unless told to submit. */
export function Button({ variant, size, icon, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {icon && <Icon name={icon} className={size === 'medium' ? undefined : 'size-5 text-[20px]'} />}
      {children}
    </button>
  );
}
