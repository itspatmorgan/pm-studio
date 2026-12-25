import { createContext, use, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import styles from './living.module.css';

// Words that work. The sentence is the control: a number you drag, a word you press, one of a few you choose. What a word
// changes is always the figure beside it, and the rest of the sentence keeps up.

/** What the reader has set, so the copy they print is the one they made. */
export type Reading = {
  qr: boolean;
  payroll: boolean;
  days: number;
  bar: number;
  ruled: 'open' | 'accepted' | 'rejected';
  production: boolean;
  reach: boolean;
  limit: number;
  block: boolean;
  make: number;
  corner: number;
  /** The hour in Lisbon, once the reader has moved it. */
  hour: number | null;
  tile: number;
  name: string;
  deep: boolean;
};
export const start: Reading = { qr: true, payroll: true, days: 45, bar: 95, ruled: 'open', production: true, reach: false, limit: 60, block: true, make: 0, corner: 4, hour: null, tile: 3, name: '', deep: false };
export const ReadingContext = createContext<{ now: Reading; set: (next: Partial<Reading>) => void }>({ now: start, set: () => {} });
export const useReading = () => use(ReadingContext);

type Scrubbed = {
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Pixels of drag to a step. */
  travel?: number;
  /** Runs past its end and back to its start, as hours do. */
  round?: boolean;
  label: string;
  say?: (v: number) => string;
  /** Room for its longest value, in characters, so the line doesn't jump. */
  room?: number;
  onChange: (v: number) => void;
};

export function Scrub({ value, min, max, step = 1, travel = 5, round, label, say = String, room, onChange }: Scrubbed) {
  const from = useRef<{ x: number; value: number } | null>(null);
  const put = (v: number) => {
    const span = max - min;
    const next = round ? ((((v - min) % span) + span) % span) + min : Math.max(min, Math.min(max, v));
    onChange(Math.round(next / step) * step);
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (!by) return;
    e.preventDefault();
    put(value + by * step);
  };
  const down = (e: PointerEvent<HTMLSpanElement>) => {
    from.current = { x: e.clientX, value };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (from.current) put(from.current.value + ((e.clientX - from.current.x) / travel) * step);
  };
  const up = () => void (from.current = null);
  return (
    <span role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={say(value)} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={`${styles.word} ${styles.scrub}`} style={room ? { minWidth: `${room}ch` } : undefined}>
      {say(value)}
    </span>
  );
}

/** A word that's in or out. Out, it's struck through and the figure does without it. */
export function Toggle({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={() => onChange(!on)} className={`${styles.word} ${styles.toggle}`}>
      {children}
    </button>
  );
}

/** A word to press: it does something, or turns into another. `current` marks the one that's chosen among a few. */
export function Press({ onClick, current, children }: { onClick: () => void; current?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={current} onClick={onClick} className={`${styles.word} ${current === false ? styles.resting : ''}`}>
      {children}
    </button>
  );
}
