import { Tooltip as Base } from '@base-ui/react/tooltip';
import { cloneElement, type ReactElement, type ReactNode, useState } from 'react';

// From md.comp.plain-tooltip: an inverse-surface container with inverse-on-surface body-small text, extra-small
// corners, 24dp tall at least, 8dp at the sides and 4dp above and below.
const popup =
  'max-w-50 rounded-xs bg-inverse-surface px-2 py-1 text-body-small text-inverse-on-surface ' +
  'origin-(--transform-origin) transition-[opacity,scale] duration-(--duration-effects-fast) ease-effects-fast ' +
  'data-[starting-style]:scale-90 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0';

interface TooltipProps {
  /** What the control does, in a few words. Shown on hover or keyboard focus, after a moment. */
  label: ReactNode;
  /** One control: a button or an IconButton. Its own title is dropped, so the browser's doesn't show as well. */
  children: ReactElement<{ title?: string }>;
  /** Which side of the control it opens on. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Keeps it from opening, such as while the control's own menu is open. */
  disabled?: boolean;
}

/** Material's plain tooltip: a short label for a control, such as an icon button. */
export function Tooltip({ label, children, side = 'top', disabled = false }: TooltipProps) {
  // Opened inside the nearest place that sets its own colors (marked data-tooltips), or else the system's theme, so it's
  // drawn in the inverse of whatever the control sits on.
  const [container, setContainer] = useState<HTMLElement | null>(null);
  return (
    <Base.Root disabled={disabled}>
      <Base.Trigger
        render={cloneElement(children, { title: undefined })}
        ref={(el: HTMLElement | null) => setContainer(el?.closest<HTMLElement>('[data-tooltips], .material-theme') ?? null)}
      />
      <Base.Portal container={container ?? undefined}>
        <Base.Positioner side={side} sideOffset={8} className="z-50">
          <Base.Popup className={popup}>{label}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

/** Lets tooltips in a row open at once after the first, as people move along it. */
export function TooltipGroup({ children }: { children: ReactNode }) {
  return (
    <Base.Provider delay={500} closeDelay={0}>
      {children}
    </Base.Provider>
  );
}
