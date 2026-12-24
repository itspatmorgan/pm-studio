import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { LYRICS } from '../_data/lyrics';
import { RECORDS, type Disc, type RecordId } from '../_data/records';
import { still } from '../_lib/gl';
import { LAST, VIEW } from '../_lib/sleeves';
import { Icon } from './Icon';
import css from './shelf.module.css';

type Props = {
  /** Its own element. Whoever draws the room hangs the sleeves on the wall, and keeps each list item over its sleeve. */
  place: RefObject<HTMLDivElement | null>;
  /** Which record the row starts at, and whether it runs down instead of across. It is slid by setting `row`. */
  row: RefObject<{ row: number; narrow: boolean }>;
  playing: RecordId | null;
  first: RecordId;
  /** The one the room is trying on, or none. */
  onTry(record: Disc | null): void;
  /** The one taken off the wall to be read. */
  onTake(record: Disc | null): void;
  onPick(record: Disc): void;
  onClose(): void;
  /** Where the player's platter will be on the screen, and how wide, for a record to be put on it. */
  platter(): { x: number; y: number; size: number } | null;
};
const CHORUS = LYRICS[2]!.join();
const EASE = 'cubic-bezier(.3,.05,.2,1)';

/** The record leaves its sleeve and goes to the player. */
function fly(disc: Disc, box: DOMRect, to: { x: number; y: number; size: number } | null, into: Element | null) {
  if (!to || !into || still()) return;
  const wide = box.width * 0.95;
  const flying = document.createElement('div');
  flying.className = css.flying!;
  flying.style.setProperty('--label', `rgb(${disc.label.map(v => Math.round(v * 225)).join(' ')})`);
  Object.assign(flying.style, { left: `${box.left + (box.width - wide) / 2}px`, top: `${box.top + (box.height - wide) / 2}px`, width: `${wide}px`, height: `${wide}px` });
  into.append(flying);
  const dx = to.x - box.left - box.width / 2;
  const dy = to.y - box.top - box.height / 2;
  const small = to.size / wide;
  const flight = flying.animate(
    [
      { transform: `translateY(${-wide * 0.3}px)`, opacity: 0 },
      { transform: `translateY(${-wide * 0.42}px) rotate(20deg)`, opacity: 1, offset: 0.14 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - wide * 0.3}px) scale(${(1 + small) / 2.2}) rotate(130deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${small}) rotate(300deg)`, opacity: 1, offset: 0.94 },
      { transform: `translate(${dx}px, ${dy}px) scale(${small}) rotate(330deg)`, opacity: 0 },
    ],
    { duration: 1500, easing: EASE },
  );
  const landed = () => flying.remove();
  flight.onfinish = landed;
  flight.oncancel = landed;
  // A browser may hold an animation still while its tab is out of sight, so the record is cleared by the clock too.
  window.setTimeout(landed, 1700);
}

/**
 * The records on the wall. Rest on one and the room tries it on; press it and it plays. What is here is only what can be
 * pressed and read: the sleeves themselves are in the room, drawn and lit with it.
 */
export function Shelf({ place, row, playing, first, onTry, onTake, onPick, onClose, platter }: Props) {
  const [taken, setTaken] = useState<Disc | null>(null);
  const sleeves = useRef(new Map<RecordId, HTMLButtonElement>());
  const card = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const waiting = useRef(0);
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
    const there = `translate(${from.left + from.width / 2 - here.x}px, ${from.top + from.height / 2 - here.y}px) scale(${from.width / width}) rotateY(0deg)`;
    return el.animate([{ transform: there }, { transform: 'rotateY(180deg)' }], { duration: back ? 480 : 720, easing: EASE, direction: back ? 'reverse' : 'normal', fill: back ? 'forwards' : 'none' });
  };
  useLayoutEffect(() => {
    if (!taken) return;
    turn(taken, false);
    play.current?.focus({ preventScroll: true });
  }, [taken]);
  const take = (disc: Disc) => {
    rest(disc, 0);
    onTake(disc);
    setTaken(disc);
  };
  const putBack = () => {
    if (!taken) return;
    const was = taken;
    turn(was, true);
    window.setTimeout(
      () => {
        onTake(null);
        setTaken(null);
        window.requestAnimationFrame(() => sleeves.current.get(was.id)?.focus({ preventScroll: true }));
      },
      still() ? 0 : 470,
    );
  };

  const start = (disc: Disc, box: DOMRect) => {
    window.clearTimeout(waiting.current);
    const into = place.current?.parentElement ?? null;
    const other = playing !== disc.id;
    onPick(disc);
    if (other) fly(disc, box, platter(), into);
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
          <li key={disc.id} onPointerEnter={() => rest(disc)} onPointerLeave={event => event.pointerType === 'mouse' && rest(null, 350)}>
            <button
              ref={el => void (el ? sleeves.current.set(disc.id, el) : sleeves.current.delete(disc.id))}
              type="button"
              className={css.sleeve}
              aria-label={playing === disc.id ? `${disc.title}, playing. Back to the room` : `Play ${disc.title}, ${disc.length}`}
              onFocus={event => {
                reveal(disc);
                if (event.currentTarget.matches(':focus-visible')) rest(disc);
              }}
              onClick={event => !slid.current && start(disc, event.currentTarget.querySelector('i')!.getBoundingClientRect())}
            >
              <i />
            </button>
            <button type="button" className={css.turn} aria-label={`Turn over ${disc.title}`} onFocus={event => event.currentTarget.matches(':focus-visible') && rest(disc)} onClick={() => take(disc)}>
              Turn it over
            </button>
          </li>
        ))}
      </ul>
      {!!LAST && !taken && (
        <div className={css.along}>
          <button type="button" aria-label="Earlier records" disabled={from === 0} onClick={() => settle(-VIEW)}>
            <Icon of="back" />
          </button>
          <p>
            {from + 1}–{from + VIEW} of {RECORDS.length}
          </p>
          <button type="button" aria-label="More records" disabled={from === LAST} onClick={() => settle(VIEW)}>
            <Icon of="on" />
          </button>
        </div>
      )}
      <button type="button" className={css.close} aria-label={taken ? 'Back to the records' : 'Back to the room'} onClick={taken ? putBack : onClose}>
        <Icon of="close" />
      </button>
      {taken && (
        <div className={css.hands} data-page onClick={event => event.target === event.currentTarget && putBack()}>
          <div ref={card} className={css.card} style={{ '--label': `rgb(${taken.label.map(v => Math.round(v * 225)).join(' ')})` } as CSSProperties}>
            <img className={css.front} src={taken.cover} alt="" draggable={false} />
            <div className={css.back}>
              <header>
                <h2>{taken.title}</h2>
                <button ref={play} type="button" onClick={() => start(taken, card.current!.getBoundingClientRect())}>
                  <Icon of="play" />
                  {playing === taken.id ? 'Back to it' : 'Play'}
                </button>
              </header>
              {taken.words ? (
                <div className={css.words} tabIndex={0} role="group" aria-label="Words">
                  <div>
                    {LYRICS.map((verse, i) => (
                      <p key={i}>{i > 2 && verse.join() === CHORUS ? <em>Chorus</em> : verse.map(line => <span key={line}>{line}</span>)}</p>
                    ))}
                  </div>
                </div>
              ) : (
                <ul className={css.players}>
                  {taken.played.split(', ').map(part => (
                    <li key={part}>{part}</li>
                  ))}
                </ul>
              )}
              <footer>
                {taken.words ? `${taken.played}. Music and words` : 'Music'} by Patrick Morgan, {taken.length}. {taken.film.credit} The sleeve and the room were painted by a model, Nano Banana. The room’s sound: a hall of the Kunsthistorisches Museum, Vienna, recorded by raphaelr, public domain.
              </footer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
