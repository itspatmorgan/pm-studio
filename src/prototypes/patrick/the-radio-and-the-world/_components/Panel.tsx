import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import css from './panel.module.css';

type Props = {
  on: boolean;
  hidden: boolean;
  volume: number;
  onStart(): void;
  onStop(): void;
  onSleeve(): void;
  onVolume(level: number): void;
  /** A key is going down. */
  onTouch(): void;
};

/** The player's own faceplate, brought within reach: a pilot lamp, piano keys that stay down, and a volume knob. */
export function Panel({ on, hidden, volume, onStart, onStop, onSleeve, onVolume, onTouch }: Props) {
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
    <div className={`${css.panel} ${on ? css.night : ''}`} role="group" aria-label="Record player" style={{ opacity: hidden ? 0 : 1, pointerEvents: hidden ? 'none' : undefined }}>
      <span className={`${css.lamp} ${on ? css.lit : ''}`} aria-hidden="true" />
      <p className={css.name}>
        ocean of memories
        <span>33 ⅓ · side 1</span>
      </p>
      <div className={css.keys}>
        <button type="button" className={css.key} onPointerDown={onTouch} aria-pressed={on} onClick={onStart}>
          <i />
          start
        </button>
        <button type="button" className={css.key} onPointerDown={onTouch} aria-pressed={!on} onClick={onStop}>
          <i />
          stop
        </button>
        <button type="button" className={css.key} onPointerDown={onTouch} onClick={onSleeve}>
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
          style={{ rotate: `${-135 + volume * 270}deg` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (turn.current = null)}
          onPointerCancel={() => (turn.current = null)}
          onKeyDown={keys}
        />
        <span>volume</span>
      </div>
    </div>
  );
}
