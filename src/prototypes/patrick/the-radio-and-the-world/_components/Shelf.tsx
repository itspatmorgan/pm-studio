import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { LYRICS } from '../_data/lyrics';
import { RECORDS, type Disc, type RecordId } from '../_data/records';
import { still } from '../_lib/gl';
import { Icon } from './Icon';
import css from './shelf.module.css';

type Props = {
  playing: RecordId | null;
  first: RecordId;
  onPick(record: Disc): void;
  onPause(): void;
  onClose(): void;
  /** Where the player's platter is on the screen, and how wide, for a record to be put on it. */
  platter(): { x: number; y: number; size: number } | null;
};
const CHORUS = LYRICS[2]!.join();
const label = (disc: Disc) => ({ '--label': `rgb(${disc.label.map(v => Math.round(v * 225)).join(' ')})` }) as CSSProperties;

/** The records, side by side on their shelf. Play one from there, or take it down to look at it and turn it over. */
export function Shelf({ playing, first, onPick, onPause, onClose, platter }: Props) {
  const [taken, setTaken] = useState<Disc | null>(null);
  const [turned, setTurned] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const row = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  /** Where on the shelf the one in your hands came from. */
  const from = useRef<DOMRect | null>(null);
  const covers = useRef(new Map<RecordId, HTMLButtonElement>());

  useEffect(() => {
    const cover = covers.current.get(first);
    cover?.focus({ preventScroll: true });
    // On a narrow screen the shelf is wider than you can see, so it starts at the record that was on last.
    if (cover && row.current) row.current.scrollLeft = cover.offsetLeft - (row.current.clientWidth - cover.clientWidth) / 2;
  }, [first]);

  /** The sleeve comes off the shelf into your hands, and goes back the same way. */
  const carry = (back: boolean) => {
    const el = card.current;
    const place = from.current;
    if (!el || !place || still()) return null;
    const here = el.getBoundingClientRect();
    const there = `translate(${place.left + place.width / 2 - here.left - here.width / 2}px, ${place.top + place.height / 2 - here.top - here.height / 2}px) scale(${place.width / here.width})`;
    return el.animate(back ? [{ transform: 'none' }, { transform: there }] : [{ transform: there }, { transform: 'none' }], { duration: back ? 320 : 480, easing: 'cubic-bezier(.2,.75,.2,1)', fill: back ? 'forwards' : 'none' });
  };
  useLayoutEffect(() => {
    if (!taken) return;
    carry(false);
    play.current?.focus({ preventScroll: true });
  }, [taken]);
  const take = (disc: Disc) => {
    from.current = covers.current.get(disc.id)!.getBoundingClientRect();
    setTurned(false);
    setTaken(disc);
  };
  const putBack = () => {
    const was = taken;
    const done = () => {
      setTaken(null);
      setTurned(false);
      window.requestAnimationFrame(() => was && covers.current.get(was.id)?.focus({ preventScroll: true }));
    };
    const going = turned ? null : carry(true);
    if (going) going.onfinish = done;
    else done();
  };

  /** The record goes from its sleeve to the player, the shelf clears, and the room begins. */
  const start = (disc: Disc, sleeve: Element | null) => {
    onPick(disc);
    const to = platter();
    const box = sleeve?.getBoundingClientRect();
    setLeaving(true);
    if (!to || !box || still()) return onClose();
    const flying = document.createElement('div');
    flying.className = css.flying!;
    flying.style.setProperty('--label', `rgb(${disc.label.map(v => Math.round(v * 225)).join(' ')})`);
    const wide = box.width * 0.95;
    Object.assign(flying.style, { left: `${box.left + (box.width - wide) / 2}px`, top: `${box.top + (box.height - wide) / 2}px`, width: `${wide}px`, height: `${wide}px` });
    row.current?.closest('[role=dialog]')?.parentElement?.append(flying);
    const dx = to.x - box.left - box.width / 2;
    const dy = to.y - box.top - box.height / 2;
    const flight = flying.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 60}px) scale(${1 - (1 - to.size / wide) * 0.45}) rotate(110deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(${to.size / wide}) rotate(300deg)`, opacity: 1, offset: 0.92 },
        { transform: `translate(${dx}px, ${dy}px) scale(${to.size / wide}) rotate(330deg)`, opacity: 0 },
      ],
      { duration: 1150, easing: 'cubic-bezier(.45,.05,.25,1)' },
    );
    const landed = () => flying.remove();
    flight.onfinish = landed;
    flight.oncancel = landed;
    // A browser may hold an animation still while its tab is out of sight, so the record is cleared by the clock too.
    window.setTimeout(landed, 1300);
    window.setTimeout(onClose, 700);
  };

  const keys = (event: KeyboardEvent) => {
    event.stopPropagation();
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (event.key === 'Escape') (taken ? putBack : onClose)();
    else if (step && taken) setTurned(!turned);
    else if (step) {
      const at = RECORDS.findIndex(disc => covers.current.get(disc.id)?.closest('li')?.contains(document.activeElement));
      covers.current.get(RECORDS[Math.min(RECORDS.length - 1, Math.max(0, at + step))]!.id)?.focus();
    } else return;
    event.preventDefault();
  };
  /** It leans a little toward your hand, and the light slides over the card as it does. */
  const lean = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || still()) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--x', String((event.clientX - box.left) / box.width - 0.5));
    event.currentTarget.style.setProperty('--y', String((event.clientY - box.top) / box.height - 0.5));
  };
  const straighten = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty('--x');
    event.currentTarget.style.removeProperty('--y');
  };

  return (
    <div className={css.shelf} role="dialog" aria-modal="true" aria-label="Records" data-taken={!!taken || undefined} data-leaving={leaving || undefined} onKeyDown={keys}>
      <button type="button" className={css.close} aria-label={taken ? 'Back to the shelf' : 'Close'} onClick={taken ? putBack : onClose}>
        <Icon of="close" />
      </button>
      <div className={css.wall} inert={!!taken} onClick={event => event.target === event.currentTarget && onClose()}>
        <ul ref={row} className={css.row} onClick={event => event.target === event.currentTarget && onClose()}>
          {RECORDS.map(disc => (
            <li key={disc.id} style={label(disc)} data-gone={taken === disc || undefined}>
              <button
                ref={el => void (el ? covers.current.set(disc.id, el) : covers.current.delete(disc.id))}
                type="button"
                className={css.sleeve}
                aria-label={`${disc.title}, ${disc.length}. Take it down`}
                onClick={() => take(disc)}
                onPointerMove={lean}
                onPointerLeave={straighten}
              >
                <span className={css.disc} />
                <span className={css.front}>
                  <img src={disc.cover} alt="" draggable={false} />
                </span>
              </button>
              <div className={css.under}>
                <button
                  type="button"
                  className={css.quick}
                  aria-label={playing === disc.id ? `Pause ${disc.title}` : `Play ${disc.title}`}
                  onClick={() => (playing === disc.id ? onPause() : start(disc, covers.current.get(disc.id) ?? null))}
                >
                  <Icon of={playing === disc.id ? 'pause' : 'play'} />
                </button>
                <p>
                  <strong>{disc.title}</strong>
                  <span>{disc.length}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {taken && (
        <div className={css.hands} style={label(taken)} onClick={event => event.target === event.currentTarget && putBack()}>
          <div ref={card} className={css.held} data-turned={turned || undefined} onPointerMove={lean} onPointerLeave={straighten}>
            <span className={css.disc} />
            <div className={css.card}>
              <div className={css.front} onClick={() => setTurned(true)}>
                <img src={taken.cover} alt={`The sleeve of ${taken.title}`} draggable={false} />
              </div>
              <div className={css.back} inert={!turned}>
                <header>
                  <h2>{taken.title}</h2>
                  <p>Patrick Morgan, {taken.length}</p>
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
                  {taken.words ? `${taken.played}. Music and words` : 'Music'} by Patrick Morgan. {taken.film.credit} The sleeve and the room were painted by a model, Nano Banana. The room’s sound: a hall of the Kunsthistorisches Museum, Vienna, recorded by raphaelr, public domain.
                </footer>
              </div>
            </div>
          </div>
          <div className={css.does}>
            <button ref={play} type="button" className={css.main} onClick={() => (playing === taken.id ? onPause() : start(taken, card.current))}>
              <Icon of={playing === taken.id ? 'pause' : 'play'} />
              {playing === taken.id ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => setTurned(!turned)}>
              <Icon of="flip" />
              Turn over
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
