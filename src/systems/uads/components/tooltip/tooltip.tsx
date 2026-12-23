import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';
import { cn } from 'cn';
import { Cast } from '../hatch';
import { usePortal } from '../provider';
import { serif } from '../type';
import styles from './tooltip.module.css';

// What a pointer lifts off the page, in Paper's two forms: a label that names a thing, and a card that says more about it. Gloss and the
// running head lift the same two, so every one on the site looks and moves alike.

/** A one-line label's surface, for a popup that isn't a Tooltip, such as the running head's. */
export const label = `${styles.label} ${serif}`;
/** A card's popup, for one that isn't a Tooltip, such as a Gloss. Put a `Card` inside it. */
export const lifted = styles.card;

/** A card's paper, casting the page's hatched shadow. Give it its width; a `Note` holds its words. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Cast hatch="cross" />
      <div className="relative overflow-hidden border border-(--line) bg-background">{children}</div>
    </div>
  );
}

/** A card's words, in Newsreader. Under a picture, it's ruled off from it. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(`${serif} border-(--line) px-4 py-3 text-[15px] leading-[1.45] text-pretty not-first:border-t`, className)}>{children}</div>;
}

function TooltipProvider(props: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={300} {...props} />;
}
function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root {...props} />;
}
function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger {...props} />;
}
/** A label by default. With `card`, a card: give it a width in `className`, and a picture and a `Note`, or a `Note` alone. */
function TooltipContent({ className, children, side, sideOffset, card, ...props }: TooltipPrimitive.Popup.Props & Pick<TooltipPrimitive.Positioner.Props, 'side' | 'sideOffset'> & { card?: boolean }) {
  return <TooltipPrimitive.Portal container={usePortal()}>
    <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset ?? (card ? 14 : 8)} collisionPadding={16} className="isolate z-50">
      <TooltipPrimitive.Popup data-slot="tooltip-content" className={card ? styles.card : label} {...props}>
        {card ? <Card className={className as string}>{children}</Card> : <span className={className as string}>{children}</span>}
      </TooltipPrimitive.Popup>
    </TooltipPrimitive.Positioner>
  </TooltipPrimitive.Portal>;
}
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
