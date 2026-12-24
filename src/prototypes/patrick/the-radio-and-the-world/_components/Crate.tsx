import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { LYRICS } from '../_data/lyrics';
import { RECORDS, type Disc, type RecordId } from '../_data/records';
import css from './crate.module.css';

/** Sleeves with nothing in them yet, at the back of the crate: the colours of their card. */
const BLANK = ['#d9cdb6', '#c4b59a', '#e2dccd', '#b7a78c', '#d2c7b2', '#a99a80'];

type Props = { playing: RecordId | null; first: RecordId; onPick(record: Disc): void; onClose(): void };

/** A crate of records to dig through. Flip from one to the next, pull one out, turn it over, put it on. */
export function Crate({ playing, first, onPick, onClose }: Props) {
  const [at, setAt] = useState(() => Math.max(0, RECORDS.findIndex(record => record.id === first)));
  const [out, setOut] = useState(false);
  const [turned, setTurned] = useState(false);
  const sleeves = useRef<(HTMLButtonElement | null)[]>([]);
  const start = useRef<HTMLButtonElement>(null);
  const hand = useRef<null | { x: number; y: number; from: number; moved: boolean }>(null);
  const wheel = useRef({ sum: 0, until: 0 });
  const record = RECORDS[at]!;

  const flip = (to: number) => {
    if (out) return;
    setAt(Math.min(RECORDS.length - 1, Math.max(0, to)));
  };
  const back = () => {
    setOut(false);
    setTurned(false);
  };
  useEffect(() => {
    if (out) start.current?.focus({ preventScroll: true });
    else sleeves.current[at]?.focus({ preventScroll: true });
  }, [at, out]);

  const keys = (event: KeyboardEvent) => {
    event.stopPropagation();
    if (event.key === 'Escape') (out ? back : onClose)();
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') flip(at + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') flip(at - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      className={css.dig}
      role="dialog"
      aria-modal="true"
      aria-label="A crate of records"
      data-out={out || undefined}
      onKeyDown={keys}
      onWheel={event => {
        const w = wheel.current;
        if (event.timeStamp < w.until) return;
        w.sum += Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (Math.abs(w.sum) < 40) return;
        flip(at + Math.sign(w.sum));
        Object.assign(w, { sum: 0, until: event.timeStamp + 420 });
      }}
      onPointerDown={event => (hand.current = { x: event.clientX, y: event.clientY, from: at, moved: false })}
      onPointerMove={event => {
        const h = hand.current;
        if (!h || !event.buttons) return;
        const far = Math.abs(event.clientY - h.y) > Math.abs(event.clientX - h.x) ? event.clientY - h.y : h.x - event.clientX;
        if (Math.abs(far) > 12) h.moved = true;
        flip(h.from + Math.round(far / 90));
      }}
      onClick={event => event.target === event.currentTarget && !hand.current?.moved && (out ? back : onClose)()}
    >
      <div className={css.crate}>
        <div className={css.rear} />
        {BLANK.map((card, i) => (
          <div key={card} className={`${css.sleeve} ${css.blank}`} style={{ '--k': RECORDS.length - at + i, '--card': card } as CSSProperties} aria-hidden="true" />
        ))}
        {RECORDS.map((disc, i) => (
          <button
            key={disc.id}
            ref={el => void (sleeves.current[i] = el)}
            type="button"
            className={css.sleeve}
            style={{ '--k': i - at, '--label': `rgb(${disc.label.map(v => Math.round(v * 225)).join(' ')})` } as CSSProperties}
            data-place={i < at ? 'past' : i === at ? 'front' : 'behind'}
            data-turned={(out && i === at && turned) || undefined}
            tabIndex={i === at ? 0 : -1}
            aria-label={i === at ? (out ? `${disc.title}. Turn it over` : `${disc.title}, ${disc.length}. Pull it out`) : `Flip to ${disc.title}`}
            onClick={() => {
              if (hand.current?.moved) return;
              if (i !== at) flip(i);
              else if (out) setTurned(!turned);
              else setOut(true);
            }}
          >
            <span className={css.disc} />
            <span className={css.card}>
              <img src={disc.cover} alt="" draggable={false} />
              <span className={css.reverse}>
                <strong>{disc.title}</strong>
                {disc.src ? null : <em>{LYRICS.map(verse => verse.join(' / ')).join('\n')}</em>}
                <span>{disc.played}.</span>
                <small>
                  {disc.src ? 'Music' : 'Music and words'} by Patrick Morgan. {disc.film?.credit} The sleeve and the room were painted by a model, Nano Banana. The sound of the room is a hall of the Kunsthistorisches Museum in Vienna, recorded by raphaelr, public domain.
                </small>
              </span>
            </span>
          </button>
        ))}
        <div className={css.plank} aria-hidden="true">
          <span>Unknown Arts</span>
        </div>
      </div>
      <div className={css.about}>
        <p aria-live="polite">
          <strong>{record.title}</strong>
          <span>{playing === record.id ? 'Playing now' : record.length}</span>
        </p>
        <div className={css.does}>
          {out ? (
            <>
              <button ref={start} type="button" className={css.main} onClick={() => onPick(record)}>
                {playing === record.id ? 'Back to it' : 'Put it on'}
              </button>
              <button type="button" onClick={() => setTurned(!turned)}>
                {turned ? 'See the front' : 'Turn it over'}
              </button>
              <button type="button" onClick={back}>
                Put it back
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={at === 0} onClick={() => flip(at - 1)}>
                Previous
              </button>
              <button type="button" disabled={at === RECORDS.length - 1} onClick={() => flip(at + 1)}>
                Next
              </button>
              <button type="button" onClick={onClose}>
                Back to the room
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
