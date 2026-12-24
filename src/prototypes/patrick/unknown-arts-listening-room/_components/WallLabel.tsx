import type { RefObject } from 'react';
import { Icon } from './Icon';
import css from './label.module.css';

type Props = {
  /** Its own element: whoever draws the room keeps it in place on the wall. */
  place: RefObject<HTMLDivElement | null>;
  onChoose(): void;
  /** Your hand is on the button, or has left it. The room gets ready. */
  onNear(near: boolean): void;
};

/** What to do first, on the wall under the room's name. Once a record is on, the controls are the Desk's. */
export function WallLabel({ place, onChoose, onNear }: Props) {
  return (
    <div ref={place} className={css.label}>
      <button
        type="button"
        className={css.choose}
        onClick={onChoose}
        onPointerEnter={event => event.pointerType === 'mouse' && onNear(true)}
        onPointerLeave={() => onNear(false)}
        onFocus={event => event.currentTarget.matches(':focus-visible') && onNear(true)}
        onBlur={() => onNear(false)}
      >
        {/* The button is a sleeve: a record slides out of it as you reach for it. */}
        <span className={css.record} aria-hidden="true">
          <i />
        </span>
        <span className={css.sleeve}>
          <Icon of="play" />
          Play a record
        </span>
      </button>
    </div>
  );
}
