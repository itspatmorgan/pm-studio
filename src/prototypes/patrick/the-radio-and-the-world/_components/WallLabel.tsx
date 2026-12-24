import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Disc } from '../_data/records';
import { Icon } from './Icon';
import css from './label.module.css';

type Props = {
  /** Its own element: whoever draws the room keeps it in place on the wall. */
  place: RefObject<HTMLDivElement | null>;
  record: Disc;
  on: boolean;
  /** Paused. */
  held: boolean;
  /** How far through the record is, 0 to 1. Whoever keeps time sets it. */
  through: RefObject<number>;
  volume: number;
  onToggle(): void;
  onStop(): void;
  onChoose(): void;
  onSeek(to: number): void;
  onVolume(level: number): void;
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/**
 * The label on the wall under the film: what is playing, how far in, and the controls of any music player. It comes when
 * you move. While you are only listening it goes, and the room draws the line itself (_lib/galleryShader.ts).
 */
export function WallLabel({ place, record, on, held: paused, through, volume, onToggle, onStop, onChoose, onSeek, onVolume }: Props) {
  const line = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const held = useRef(false);
  const [stirred, setStirred] = useState(true);

  useEffect(() => {
    if (!on) return;
    const tell = () => {
      const now = held.current ? Number(line.current!.value) : through.current;
      if (line.current) {
        line.current.value = String(now);
        line.current.style.setProperty('--at', String(now));
        line.current.setAttribute('aria-valuetext', `${clock(now * record.seconds)} of ${clock(record.seconds)}`);
      }
      if (time.current) time.current.textContent = `${clock(now * record.seconds)} / ${clock(record.seconds)}`;
    };
    tell();
    const every = window.setInterval(tell, 200);
    return () => window.clearInterval(every);
  }, [on, record, through]);

  useEffect(() => {
    let rest = 0;
    const stir = () => {
      setStirred(true);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => setStirred(false), 3200);
    };
    stir();
    for (const kind of ['pointermove', 'pointerdown', 'keydown'] as const) window.addEventListener(kind, stir);
    return () => {
      window.clearTimeout(rest);
      for (const kind of ['pointermove', 'pointerdown', 'keydown'] as const) window.removeEventListener(kind, stir);
    };
  }, [on]);

  return (
    <div ref={place} className={css.label} data-on={on || undefined} data-stirred={stirred || paused || undefined}>
      {on ? (
        <>
          <div className={css.what}>
            <strong>{record.title}</strong>
            <span ref={time} />
          </div>
          <input
            ref={line}
            className={css.line}
            type="range"
            min={0}
            max={1}
            step={0.001}
            defaultValue={0}
            aria-label="Where you are in the song"
            onPointerDown={() => (held.current = true)}
            onChange={event => {
              event.currentTarget.style.setProperty('--at', event.currentTarget.value);
              if (!held.current) onSeek(Number(event.currentTarget.value));
            }}
            onPointerUp={event => {
              held.current = false;
              onSeek(Number(event.currentTarget.value));
            }}
            onPointerCancel={() => (held.current = false)}
          />
          <div className={css.more}>
            <button type="button" aria-label={paused ? 'Play' : 'Pause'} onClick={onToggle}>
              <Icon of={paused ? 'play' : 'pause'} />
            </button>
            <button type="button" aria-label="Stop" onClick={onStop}>
              <Icon of="stop" />
            </button>
            <button type="button" className={css.said} onClick={onChoose}>
              <Icon of="records" />
              Records
            </button>
            <label>
              <Icon of="volume" />
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                style={{ ['--at' as string]: volume }}
                className={css.line}
                onChange={event => onVolume(Number(event.currentTarget.value))}
              />
            </label>
          </div>
        </>
      ) : (
        <button type="button" className={css.choose} onClick={onChoose}>
          <Icon of="play" />
          Play a record
        </button>
      )}
    </div>
  );
}
