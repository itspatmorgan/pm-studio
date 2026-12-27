import { cn } from '../../libraries/class-names';

interface IconProps {
  /** Any Material Symbol, by the name Google lists it under, such as "close" or "photo_camera". */
  name: string;
  /** In pixels. */
  size?: 18 | 20 | 24 | 40;
  className?: string;
}

/** A Material Symbol, in the color of the text around it. It's decoration: the control it sits in names itself. */
export function Icon({ name, size = 24, className }: IconProps) {
  return (
    <span
      aria-hidden
      className={cn('material-symbols-rounded shrink-0 overflow-hidden select-none', className)}
      // The icon font's own stylesheet sets 24px, over any class.
      style={{ width: size, height: size, fontSize: size }}
    >
      {name}
    </span>
  );
}
