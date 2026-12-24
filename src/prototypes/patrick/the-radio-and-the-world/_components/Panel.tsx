import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import type { Disc } from '../_data/records';
import { stage, still } from '../_lib/gl';
import { MARGIN, TOP, UNIT } from '../_lib/unitShader';
import css from './panel.module.css';

type Props = {
  /** The record on the platter: its name and length are on the scale. */
  record: Disc;
  on: boolean;
  hidden: boolean;
  volume: number;
  /** How far through the minute the record is, from 0 to 1. Whoever keeps time sets it. */
  at: RefObject<number>;
  onStart(): void;
  onStop(): void;
  onSleeve(): void;
  /** Take the records off the shelf to choose another. */
  onChoose(): void;
  onVolume(level: number): void;
};

/** Where everything is on the unit's face, in pixels from its top left. A phone gets a narrower one. */
type Face = { wide: number; high: number; glass: [number, number, number, number]; keys: [number, number, number]; row: number; knob: number; lamp: number; screws: boolean };
const WIDE: Face = { wide: 456, high: 80, glass: [25, 13, 219, 65], keys: [253, 291, 329], row: 33, knob: 384, lamp: 425, screws: true };
const NARROW: Face = { wide: 336, high: 80, glass: [13, 13, 131, 65], keys: [159, 195, 231], row: 33, knob: 283, lamp: 320, screws: false };
const KNOB = 18;
/** How much of it shows when it has stepped aside: its top, and a sliver of its front. */
const LIP = TOP + 5;
const NAMES = ['start', 'stop', 'text'] as const;

/** The scale runs a little in from the ends of the glass. */
const run = ({ glass }: Face) => ({ from: glass[0] + 11, long: glass[2] - glass[0] - 22 });

/** Everything printed: on the back of the glass in red, on the steel in green, for the shader to ink. */
function printed(face: Face, ratio: number, { title, seconds }: Disc) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.round((face.wide + 2 * MARGIN) * ratio);
  sheet.height = Math.round((face.high + TOP + MARGIN) * ratio);
  const pen = sheet.getContext('2d')!;
  pen.fillRect(0, 0, sheet.width, sheet.height);
  pen.setTransform(ratio, 0, 0, ratio, MARGIN * ratio, (MARGIN + TOP) * ratio);
  const type = (size: number, spread: number) => {
    pen.font = `400 ${size}px "Akzidenz-Grotesk", "Helvetica Neue", Helvetica, Arial, sans-serif`;
    if ('letterSpacing' in pen) pen.letterSpacing = `${spread}px`;
  };
  const { from, long } = run(face);
  pen.fillStyle = '#f00';
  type(face.screws ? 11 : 10.5, 0.4);
  pen.fillText(title.toLowerCase(), from, 30);
  if (face.screws) {
    pen.fillStyle = '#900';
    type(8.5, 0.5);
    pen.textAlign = 'right';
    pen.fillText('33⅓', from + long, 30);
  }
  pen.textAlign = 'center';
  pen.fillStyle = '#d00';
  // A short record is marked in seconds; a whole song in minutes, with a tick for every ten seconds.
  const song = seconds > 90;
  const [fine, main, named] = song ? [10, 60, 60] : [2, 10, face.screws ? 10 : 20];
  for (let s = 0; s <= seconds; s += fine) pen.fillRect(from + (s / seconds) * long - 0.4, 38, 0.8, s % main ? 3.5 : 7);
  type(7.5, 0.2);
  for (let s = 0; s <= seconds; s += named) pen.fillText(String(song ? s / 60 : s), from + (s / seconds) * long, 56);
  pen.fillStyle = '#0f0';
  type(8.5, 0.5);
  NAMES.forEach((name, i) => pen.fillText(name, face.keys[i]!, 65));
  pen.fillText('volume', face.knob, 69);
  for (let i = 0; i <= 10; i++) {
    const turn = ((-135 + i * 27) * Math.PI) / 180;
    pen.save();
    pen.translate(face.knob, face.row);
    pen.rotate(turn);
    pen.fillRect(-0.45, -KNOB - 8, 0.9, i % 5 ? 2.6 : 4);
    pen.restore();
  }
  return sheet;
}

/**
 * The hi-fi's control unit, standing at the near edge of the room. It is drawn as the object itself (_lib/unitShader.ts)
 * with plain buttons laid over it. It keeps out of the way: left alone it sinks until only its top shows, and comes
 * back when you reach for that edge, tap it, or move to it with the keyboard.
 */
export function Panel({ record, on, hidden, volume, at, onStart, onStop, onSleeve, onChoose, onVolume }: Props) {
  const [face, setFace] = useState<Face>(WIDE);
  const [up, setUp] = useState(true);
  const unit = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef<{ y: number; x: number; from: number } | null>(null);
  const held = useRef([false, false, false]);
  const now = useRef({ on, volume, record });
  now.current = { on, volume, record };

  useEffect(() => {
    const small = window.matchMedia('(max-width: 34rem)');
    const fit = () => setFace(small.matches ? NARROW : WIDE);
    fit();
    small.addEventListener('change', fit);
    return () => small.removeEventListener('change', fit);
  }, []);

  // Stepping aside, and coming back.
  const timer = useRef(0);
  const shown = useRef(true);
  const rise = useCallback((stay: number) => {
    window.clearTimeout(timer.current);
    shown.current = true;
    setUp(true);
    const leave = () => {
      // Not from under a hand, and not from under someone using the keyboard.
      if (turn.current || held.current.some(Boolean) || unit.current?.querySelector(':focus-visible')) timer.current = window.setTimeout(leave, 800);
      else {
        shown.current = false;
        setUp(false);
      }
    };
    timer.current = window.setTimeout(leave, stay);
  }, []);
  useEffect(() => {
    rise(6000);
    /** Whether the pointer is over the unit or close to it. */
    const near = (event: globalThis.PointerEvent) => {
      const box = unit.current?.getBoundingClientRect();
      if (!box) return false;
      const room = shown.current ? 24 : 34;
      return event.clientY > (shown.current ? box.top : window.innerHeight - LIP) - room && event.clientX > box.left - 40 && event.clientX < box.right + 40;
    };
    let over = false;
    const move = (event: globalThis.PointerEvent) => {
      // A hand that is turning your head round the room isn't reaching for the controls.
      if (event.pointerType === 'touch' || (event.buttons && !turn.current)) return;
      const is = near(event);
      // A pointer left lying there doesn't hold it up for good.
      if (is) rise(8000);
      else if (over) rise(900);
      over = is;
    };
    const down = (event: globalThis.PointerEvent) => {
      if (near(event)) rise(event.pointerType === 'touch' ? 4500 : 8000);
      else if (shown.current) rise(0);
    };
    const gone = () => {
      if (over) rise(900);
      over = false;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    document.documentElement.addEventListener('pointerleave', gone);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      document.documentElement.removeEventListener('pointerleave', gone);
    };
  }, [rise]);

  useEffect(() => {
    const el = canvas.current;
    const scene = el && stage(el, UNIT, true);
    if (!el || !scene) return;
    const calm = still();
    const ease = { day: now.current.on ? now.current.record.day : 1, lit: now.current.on ? 1 : 0, down: [0, 0, 0], turn: 0 };
    let ratio = 0;
    let named = '';
    let last = performance.now();
    let drawn = '';
    let frame = 0;
    const { from, long } = run(face);
    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const { on, volume, record } = now.current;
      const to = (value: number, want: number, pace: number) => value + (want - value) * (1 - Math.exp(-dt * pace));
      // The daylight goes at the same pace as the room's.
      ease.day = to(ease.day, on ? record.day : 1, calm ? 30 : on ? 0.9 : 1.6);
      ease.lit = to(ease.lit, on ? 1 : 0, calm ? 30 : 3);
      const pressed = [on, !on, false];
      ease.down = ease.down.map((value, i) => to(value, held.current[i] ? 1.15 : pressed[i] ? 1 : 0, 38));
      ease.turn = to(ease.turn, ((-135 + volume * 270) * Math.PI) / 180, 40);
      const needle = from + at.current * long;
      const sharp = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      // It is only drawn again when something on it has changed.
      const sight = [ease.day.toFixed(3), ease.lit.toFixed(3), ...ease.down.map(v => v.toFixed(2)), ease.turn.toFixed(3), needle.toFixed(1), sharp, record.id].join();
      if (sight === drawn) return;
      drawn = sight;
      if (sharp !== ratio || record.id !== named) {
        ratio = sharp;
        named = record.id;
        const sheet = printed(face, ratio, record);
        el.width = sheet.width;
        el.height = sheet.height;
        scene.gl.viewport(0, 0, el.width, el.height);
        scene.picture('uPrint', 0, sheet);
        scene.set('uRes', el.width, el.height);
        scene.set('uDpr', ratio);
        scene.set('uBox', face.wide, face.high);
        scene.set('uGlass', ...face.glass);
        scene.set('uKeys', ...face.keys, face.row);
        scene.set('uKnob', face.knob, face.row, KNOB);
        scene.set('uLamp', face.lamp, face.row);
        scene.set('uScrews', face.screws ? 1 : 0);
      }
      scene.set('uDay', ease.day);
      scene.set('uOn', ease.lit);
      scene.set('uDown', ease.down[0]!, ease.down[1]!, ease.down[2]!);
      scene.set('uTurn', ease.turn);
      scene.set('uAt', needle);
      scene.draw();
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      scene.dispose();
    };
  }, [face, at]);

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
  const letGo = () => {
    if (turn.current) rise(4500);
    turn.current = null;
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
  const press = (i: number, is: boolean) => () => (held.current[i] = is);
  const does = [onStart, onStop, onSleeve];

  return (
    <div
      ref={unit}
      className={`${css.unit} ${up ? '' : css.aside} ${hidden ? css.away : ''}`}
      role="group"
      aria-label="Record player"
      inert={hidden}
      style={{ width: face.wide, height: face.high + TOP, ['--sink' as string]: `${face.high + TOP - LIP}px` }}
      onFocus={event => event.target.matches(':focus-visible') && rise(1500)}
    >
      <canvas key={face.wide} ref={canvas} className={css.object} style={{ width: face.wide + 2 * MARGIN, height: face.high + TOP + MARGIN, left: -MARGIN, top: -MARGIN }} aria-hidden="true" />
      <button
        type="button"
        className={css.key}
        style={{ left: face.glass[0], top: TOP + face.glass[1], width: face.glass[2] - face.glass[0], height: face.glass[3] - face.glass[1] }}
        aria-label={`${record.title}. Choose a record`}
        title="Choose a record"
        onClick={onChoose}
      />
      {NAMES.map((name, i) => (
        <button
          key={name}
          type="button"
          className={css.key}
          style={{ left: face.keys[i]! - 18, top: TOP + 8 }}
          aria-pressed={i === 2 ? undefined : i === 0 ? on : !on}
          onPointerDown={press(i, true)}
          onPointerUp={press(i, false)}
          onPointerLeave={press(i, false)}
          onPointerCancel={press(i, false)}
          onClick={does[i]}
        >
          {name}
        </button>
      ))}
      <div
        className={css.knob}
        style={{ left: face.knob - 26, top: TOP + face.row - 25 }}
        role="slider"
        tabIndex={0}
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(volume * 100)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={keys}
      />
    </div>
  );
}
