import { cn } from '../../libraries/class-names';

interface IconProps {
  /** Any Material Symbol, by the name Google lists it under, such as "close" or "photo_camera". */
  name: string;
  className?: string;
}

/** A Material Symbol at 24px, in the color of the text around it. It's decoration: the control it sits in names itself. */
export function Icon({ name, className }: IconProps) {
  return (
    <span aria-hidden className={cn('material-symbols-rounded shrink-0 overflow-hidden select-none size-6', className)}>
      {name}
    </span>
  );
}
