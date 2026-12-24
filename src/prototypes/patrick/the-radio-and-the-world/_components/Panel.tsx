import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import css from './panel.module.css';

type Props = {
  on: boolean;
  hidden: boolean;
  volume: number;
  /** The scale's pointer. Whoever keeps time moves it, by setting its `left`. */
  pointer: RefObject<HTMLElement | null>;
  onStart(): void;
  onStop(): void;
  onSleeve(): void;
  onVolume(level: number): void;
};

/** Seconds printed along the scale, for the minute of the song that plays. */
const MARKS = [0, 10, 20, 30, 40, 50, 60];

/**
 * The hi-fi's control unit, brought within reach and built as the object itself: a lacquered steel case, a glass scale
 * with a pointer, round push keys, and a turned aluminium knob over a printed scale.
 */
export function Panel({ on, hidden, volume, pointer, onStart, onStop, onSleeve, onVolume }: Props) {
  const turn = useRef<{ y: number; x: number; from: number } | null>(null);
  const set = (level: number) => onVolume(Math.min(1, Math.max(0, level)));

  const down = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    turn.current = { y: event.clientY, x: event.clientX, from: volume };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const t = turn.current;
    // Up or to the right turns it up, as a real knob feels under a finger.
    if (t) set(t.from + (t.y - event.clientY + (event.clientX - t.x)) / 140);
  };
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') set(volume + 0.05);
    else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') set(volume - 0.05);
    else if (event.key === 'Home') set(0);
    else if (event.key === 'End') set(1);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className={`${css.unit} ${on ? css.playing : ''}`} role="group" aria-label="Record player" style={{ opacity: hidden ? 0 : 1, pointerEvents: hidden ? 'none' : undefined }}>
      <span className={css.screw} aria-hidden="true" />
      <div className={css.glass}>
        <p className={css.title}>
          ocean of memories <span>33 ⅓</span>
        </p>
        <div className={css.scale} aria-hidden="true">
          <div className={css.marks}>
            {MARKS.map(mark => (
              <span key={mark} style={{ left: `${(mark / 62.6) * 100}%` }}>
                {mark}
              </span>
            ))}
          </div>
          <i ref={pointer} className={css.pointer} />
        </div>
      </div>
      <div className={css.keys}>
        <button type="button" className={`${css.key} ${css.go}`} aria-pressed={on} onClick={onStart}>
          <i />
          start
        </button>
        <button type="button" className={css.key} aria-pressed={!on} onClick={onStop}>
          <i />
          stop
        </button>
        <button type="button" className={css.key} onClick={onSleeve}>
          <i />
          text
        </button>
      </div>
      <div className={css.dial}>
        <div
          className={css.knob}
          role="slider"
          tabIndex={0}
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(volume * 100)}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (turn.current = null)}
          onPointerCancel={() => (turn.current = null)}
          onKeyDown={keys}
        >
          <i style={{ rotate: `${-135 + volume * 270}deg` }} />
        </div>
        <span>volume</span>
      </div>
      <span className={`${css.lamp} ${on ? css.lit : ''}`} aria-hidden="true" />
      <span className={css.screw} aria-hidden="true" />
    </div>
  );
}
