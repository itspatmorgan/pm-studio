import type { RefObject } from 'react';
import { Icon } from './Icon';
import css from './label.module.css';

type Props = {
  /** Its own element: whoever draws the room keeps it in place on the wall. */
  place: RefObject<HTMLDivElement | null>;
  /** Pressed. `record` is where the button's own record is on the screen. */
  onChoose(record: DOMRect): void;
  /** Pressed already: the record has gone to the wall, and the sleeve it was in goes with the lettering. */
  parting: boolean;
  /** Your hand is on the button, or has left it. The room gets ready. */
  onNear(near: boolean): void;
};

/** What to do first, on the wall under the room's name. Once a record is on, the controls are the Desk's. */
export function WallLabel({ place, parting, onChoose, onNear }: Props) {
  return (
    <div ref={place} className={css.label} data-parting={parting || undefined} inert={parting}>
      <button
        type="button"
        className={css.choose}
        onClick={event => onChoose(event.currentTarget.firstElementChild!.getBoundingClientRect())}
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
