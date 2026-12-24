import type { ReactNode, RefObject } from 'react';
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

/** The way to the records when the button on the wall is out of view. */
export function Play({ onChoose }: { onChoose(sign: DOMRect): void }) {
  return (
    <button type="button" onClick={event => onChoose(event.currentTarget.firstElementChild!.getBoundingClientRect())}>
      <Icon of="play" />
      <span>Play a record</span>
    </button>
  );
}

/** Opens the insert, from among the player's controls. */
export function About({ onOpen }: { onOpen(): void }) {
  return (
    <button type="button" className={`${css.said} ${css.about}`} aria-label="About the room" data-about onClick={onOpen}>
      <Icon of="insert" />
      <span>About</span>
    </button>
  );
}

/** The same at rest, when the one thing to do is to play a record: a word in the corner, there if you look for it. */
export function Aside({ onOpen }: { onOpen(): void }) {
  return (
    <button type="button" className={css.aside} aria-label="About the room" data-about onClick={onOpen}>
      About
    </button>
  );
}
