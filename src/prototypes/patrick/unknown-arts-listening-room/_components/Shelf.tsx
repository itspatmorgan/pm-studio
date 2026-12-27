import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { RECORDS } from '../_records';
import type { Disc } from '../_records/record';
import { still } from '../_lib/gl';
import { LAST, VIEW } from '../_lib/sleeves';
import { Colophon } from './Colophon';
import { Icon } from './Icon';
import { Strip } from './Strip';
import css from './shelf.module.css';

type Props = {
  /** Its own element. Whoever draws the room hangs the sleeves on the wall, and keeps each list item over its sleeve. */
  place: RefObject<HTMLDivElement | null>;
  /** Which record the row starts at, and whether it runs down instead of across. It is slid by setting `row`. */
  row: RefObject<{ row: number; narrow: boolean }>;
  /** The metal at the bottom, with the way back on it. */
  strip: RefObject<HTMLElement | null>;
  playing: string | null;
  first: string;
  /** The one the room is trying on, or none. */
  onTry(record: Disc | null): void;
  /** The one taken off the wall to be read. */
  onTake(record: Disc | null): void;
  /** The one that shows it has a back, by swinging a little way round. */
  onSwing(record: Disc | null): void;
  /** Put this one on. `box` is where the record itself is on the screen, if it is in your hands and not on the wall. */
  onPick(record: Disc, box: DOMRect | null): void;
  onClose(): void;
};
const EASE = 'cubic-bezier(.3,.05,.2,1)';

/** The sleeve in your hands is set aside as its record is put on: a picture of it goes, since it is no longer there to press. */
function setDown(hands: HTMLElement, into: HTMLElement) {
  const gone = hands.cloneNode(true) as HTMLElement;
  gone.inert = true;
  gone.style.animation = 'none';
  gone.querySelector('button')?.remove();
  into.append(gone);
  gone.animate([{ backgroundColor: getComputedStyle(hands).backgroundColor }, { backgroundColor: '#0d0a0800' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
  const timing: KeyframeAnimationOptions = { duration: 620, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' };
  const card = gone.lastElementChild!;
  card.animate([{ transform: 'rotateY(-180deg)' }, { transform: 'translateY(7vh) scale(.94) rotateY(-180deg)' }], timing);
  // Faded by its page: fading the card itself would flatten it, and show its front from behind.
  card.lastElementChild!.animate([{ opacity: 1 }, { opacity: 0 }], timing);
  window.setTimeout(() => gone.remove(), 750);
}

/**
 * The records on the wall. Rest on one and the room tries it on; press it and it plays. What is here is only what can be
 * pressed and read: the sleeves themselves are in the room, drawn and lit with it. A sleeve is turned over by its corner,
 * and its record is put on by pressing the record.
 */
export function Shelf({ place, row, strip, playing, first, onTry, onTake, onSwing, onPick, onClose }: Props) {
  const [taken, setTaken] = useState<Disc | null>(null);
  const sleeves = useRef(new Map<string, HTMLButtonElement>());
  const card = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const waiting = useRef(0);
  /** Whether your hand has moved since they went up. Until then a sleeve that comes to rest under it hasn't been chosen. */
  const stirred = useRef(false);
  const since = useRef(performance.now());
  const hands = useRef<HTMLDivElement>(null);
  /** The one in your hands is on its way back to the wall. */
  const [leaving, setLeaving] = useState(false);
  /** The first in view, for the count under the row. */
  const [from, setFrom] = useState(() => Math.max(0, Math.min(LAST, RECORDS.findIndex(disc => disc.id === first) - 1)));
  const drag = useRef<{ x: number; y: number; far: number; when: number; speed: number } | null>(null);
  /** Set by a drag, so that letting go of a sleeve you slid by doesn't play it. */
  const slid = useRef(false);
  const settling = useRef(0);

  useEffect(() => {
    sleeves.current.get(first)?.focus({ preventScroll: true });
    return () => window.clearTimeout(waiting.current);
  }, [first]);

  useEffect(() => {
    // The row is also slid from the room itself, by dragging the wall.
    const every = window.setInterval(() => setFrom(Math.max(0, Math.min(LAST, Math.round(row.current.row)))), 120);
    return () => {
      window.clearInterval(every);
      window.clearTimeout(settling.current);
    };
  }, [row]);
  const slide = (to: number) => {
    row.current.row = Math.max(-0.3, Math.min(LAST + 0.3, to));
  };
  const settle = (throw_ = 0) => slide(Math.max(0, Math.min(LAST, Math.round(row.current.row + throw_))));
  const sizeOf = (el: Element) => (el.querySelector('i')?.getBoundingClientRect().width ?? 200) * 1.18;

  // Listened to by hand: React's own can't stop the page from going back as you swipe.
  useEffect(() => {
    const el = place.current;
    const wheel = (event: WheelEvent) => {
      if (!LAST || !(event.target as Element).closest('main') || (event.target as Element).closest('[data-page]')) return;
      event.preventDefault();
      const by = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      slide(row.current.row + by / 260);
      window.clearTimeout(settling.current);
      settling.current = window.setTimeout(settle, 140);
    };
    const room = el?.parentElement;
    room?.addEventListener('wheel', wheel, { passive: false });
    return () => room?.removeEventListener('wheel', wheel);
  }, []);
  /** Brings one into view, for the keys. */
  const reveal = (disc: Disc) => {
    const i = RECORDS.indexOf(disc);
    if (i < row.current.row || i > row.current.row + VIEW - 1) slide(Math.max(0, Math.min(LAST, i < row.current.row ? i : i - VIEW + 1)));
  };

  /** The room waits a moment before it changes, so that passing over a sleeve on the way to another does nothing. */
  const rest = (disc: Disc | null, wait = 160) => {
    window.clearTimeout(waiting.current);
    waiting.current = window.setTimeout(() => onTry(disc), wait);
  };

  /** Off the wall and over in your hands, in one movement; and back the same way. */
  const turn = (disc: Disc, back: boolean) => {
    const el = card.current;
    const from = sleeves.current.get(disc.id)?.querySelector('i')?.getBoundingClientRect();
    if (!el || !from || still()) return null;
    const width = el.offsetWidth;
    const here = { x: el.parentElement!.clientWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
    const there = `translate(${from.left + from.width / 2 - here.x}px, ${from.top + from.height / 2 - here.y}px) scale(${from.width / width}) rotateY(-28deg)`;
    return el.animate([{ transform: there }, { transform: 'rotateY(-180deg)' }], { duration: back ? 480 : 720, easing: EASE, direction: back ? 'reverse' : 'normal', fill: back ? 'forwards' : 'none' });
  };
  useLayoutEffect(() => {
    if (!taken) return;
    turn(taken, false);
    play.current?.focus({ preventScroll: true });
  }, [taken]);
  const take = (disc: Disc) => {
    rest(disc, 0);
    onSwing(null);
    onTake(disc);
    setTaken(disc);
  };
  const putBack = () => {
    if (!taken) return;
    const was = taken;
    setLeaving(true);
    turn(was, true);
    window.setTimeout(
      () => {
        onTake(null);
        setTaken(null);
        setLeaving(false);
        window.requestAnimationFrame(() => sleeves.current.get(was.id)?.focus({ preventScroll: true }));
      },
      still() ? 0 : 470,
    );
  };

  const start = (disc: Disc) => {
    window.clearTimeout(waiting.current);
    const box = taken ? play.current!.getBoundingClientRect() : null;
    if (taken && !still()) setDown(hands.current!, place.current!.parentElement!);
    onPick(disc, box);
    onClose();
  };

  const keys = (event: KeyboardEvent) => {
    event.stopPropagation();
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (event.key === 'Escape') (taken ? putBack : onClose)();
    else if (step && !taken) {
      const at = RECORDS.findIndex(disc => sleeves.current.get(disc.id)?.closest('li')?.contains(document.activeElement));
      sleeves.current.get(RECORDS[Math.min(RECORDS.length - 1, Math.max(0, at + step))]!.id)?.focus();
    } else return;
    event.preventDefault();
  };

  return (
    <div ref={place} className={css.shelf} role="dialog" aria-label="Records" onKeyDown={keys}>
      <ul
        inert={!!taken}
        onPointerDown={event => {
          slid.current = false;
          if (LAST) drag.current = { x: event.clientX, y: event.clientY, far: 0, when: event.timeStamp, speed: 0 };
        }}
        onPointerMove={event => {
          const was = drag.current;
          if (!was || !event.buttons) return;
          const by = -(row.current.narrow ? event.clientY - was.y : event.clientX - was.x) / sizeOf(event.currentTarget);
          const took = Math.max(1, event.timeStamp - was.when);
          drag.current = { x: event.clientX, y: event.clientY, far: was.far + Math.abs(by), when: event.timeStamp, speed: was.speed * 0.6 + (by / took) * 0.4 };
          if (drag.current.far < 0.04) return;
          if (!slid.current) event.currentTarget.setPointerCapture(event.pointerId);
          slid.current = true;
          slide(row.current.row + by);
        }}
        onPointerUp={() => {
          if (slid.current) settle(Math.max(-VIEW, Math.min(VIEW, (drag.current?.speed ?? 0) * 260)));
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
          settle();
        }}
      >
        {RECORDS.map(disc => (
          <li
            key={disc.id}
            onPointerEnter={() => stirred.current && rest(disc)}
            onPointerMove={event => {
              if (stirred.current || performance.now() - since.current < 800 || !(event.movementX || event.movementY)) return;
              stirred.current = true;
              rest(disc);
            }}
            onPointerLeave={event => event.pointerType === 'mouse' && rest(null, 350)}
          >
            <button
              ref={el => void (el ? sleeves.current.set(disc.id, el) : sleeves.current.delete(disc.id))}
              type="button"
              className={css.sleeve}
              aria-label={playing === disc.id ? `${disc.title}, playing. Back to the room` : `Play ${disc.title}, ${disc.length}`}
              onFocus={event => {
                reveal(disc);
                if (event.currentTarget.matches(':focus-visible')) rest(disc);
              }}
              onClick={() => !slid.current && start(disc)}
            >
              <i />
            </button>
            <button
              type="button"
              className={css.corner}
              aria-label={`Turn over ${disc.title}`}
              onPointerEnter={event => event.pointerType === 'mouse' && stirred.current && onSwing(disc)}
              onPointerLeave={() => onSwing(null)}
              onFocus={event => {
                if (!event.currentTarget.matches(':focus-visible')) return;
                rest(disc);
                onSwing(disc);
              }}
              onBlur={() => onSwing(null)}
              onClick={() => take(disc)}
            >
              <Icon of="over" />
            </button>
          </li>
        ))}
      </ul>
      {taken && (
        <div ref={hands} className={css.hands} data-page data-leaving={leaving || undefined} data-painted={!!taken.back.painted || undefined} onClick={event => event.target === event.currentTarget && putBack()}>
          {/* The record, half out of its sleeve. */}
          <button
            ref={play}
            type="button"
            className={css.record}
            style={{ '--label': `rgb(${taken.label.map(v => Math.round(v * 225)).join(' ')})` } as CSSProperties}
            aria-label={playing === taken.id ? `${taken.title}, playing. Back to the room` : `Play ${taken.title}`}
            onClick={() => (playing === taken.id ? onClose() : start(taken))}
          >
            <Icon of="play" />
          </button>
          <div ref={card} className={css.card}>
            <img className={css.front} src={taken.cover} alt="" draggable={false} />
            <div className={css.back}>
              <Colophon disc={taken} />
            </div>
          </div>
        </div>
      )}
      <Strip place={strip} label="Records">
        {!!LAST && !taken && (
          <>
            <button type="button" aria-label="Earlier records" disabled={from === 0} onClick={() => settle(-VIEW)}>
              <Icon of="back" />
            </button>
            <p>
              {from + 1}–{from + VIEW} of {RECORDS.length}
            </p>
            <button type="button" aria-label="More records" disabled={from === LAST} onClick={() => settle(VIEW)}>
              <Icon of="on" />
            </button>
          </>
        )}
        <button key={taken ? 'back' : 'close'} type="button" onClick={taken ? putBack : onClose}>
          <Icon of={taken ? 'back' : 'close'} />
          <span>{taken ? 'All records' : 'Close'}</span>
        </button>
      </Strip>
    </div>
  );
}
