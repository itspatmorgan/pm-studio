import type { ReactNode, RefObject } from 'react';
import { outlined } from '@/systems/uads/components/button';
import { Icon } from './Icon';
import css from './desk.module.css';

type Props = {
  /** Its own element. Whoever draws the room draws the metal under it, in the room's light. */
  place: RefObject<HTMLElement | null>;
  label: string;
  children: ReactNode;
};

/**
 * The same piece of metal the player's controls stand on, cut to what is on it. There is only ever one at a time, always
 * at the bottom of the view, and it draws in or out as what you can do changes.
 */
export function Strip({ place, label, children }: Props) {
  return (
    <section ref={place} className={`${css.desk} ${css.strip}`} aria-label={label} data-out>
      <div className={css.body}>
        <div className={css.rail}>{children}</div>
      </div>
    </section>
  );
}

/** Opens the insert, from among the player's controls. */
export function About({ onOpen }: { onOpen(): void }) {
  return (
    <button type="button" className={`${css.said} ${css.about}`} aria-label="About the room" data-about onClick={onOpen}>
      <Icon of="about" />
      <span>About</span>
    </button>
  );
}

/** The same beside Play a record, in the design system's quieter button. */
export function Aside({ onOpen }: { onOpen(): void }) {
  return (
    <button type="button" className={`${outlined} ${css.aside}`} aria-label="About the room" title="About the room" data-about onClick={onOpen}>
      <Icon of="about" />
    </button>
  );
}

/** What is on the wall under the room's name, at the foot of the view while its place on the wall is out of sight. */
export function Foot({ onChoose, onOpen }: { onChoose(sign: DOMRect): void; onOpen(): void }) {
  return (
    <div className={css.foot}>
      <button type="button" className={css.play} onClick={event => onChoose(event.currentTarget.firstElementChild!.getBoundingClientRect())}>
        <Icon of="play" />
        <span>Play a record</span>
      </button>
      <Aside onOpen={onOpen} />
    </div>
  );
}
