import type { RefObject } from 'react';
import { Icon } from './Icon';
import css from './label.module.css';

type Props = {
  /** Its own element: whoever draws the room keeps it in place on the wall. */
  place: RefObject<HTMLDivElement | null>;
  onChoose(): void;
};

/** What to do first, on the wall under the room's name. Once a record is on, the controls are the Desk's. */
export function WallLabel({ place, onChoose }: Props) {
  return (
    <div ref={place} className={css.label}>
      <button type="button" className={css.choose} onClick={onChoose}>
        <Icon of="play" />
        Play a record
      </button>
    </div>
  );
}
