// Small pieces the Sound view's parts share.
import { createContext, useContext, useEffect, useRef } from 'react';
import { cn } from '@/systems/material/libraries/class-names';
import type { Range } from '../_lib/soundDesk';
import { PARAMS, plain, setting, type Mix, type Param, type SceneMix, type SoundId, type Strip, type Track } from '../_lib/soundMix';
import { NAMES } from '../_lib/soundTake';
import styles from './SoundApp.module.css';

export const COLORS: Record<Strip, string> = { street: '#7fcfff', rain: '#80cbc4', passing: '#fdd663', guitar: '#ffb59d', touch: '#81c995', reverb: '#c58af9', all: '#e3e3e3' };
export type Selection = Range & { layer: Track | 'mix' };

export const clock = (seconds: number, places = 1) =>
  `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(places).padStart(places ? 3 + places : 2, '0')}`;
export const span = ({ from, to }: Range) => {
  const places = to - from < 1 ? 2 : 1;
  return to - from < 0.005 ? clock(from, 2) : `${clock(from, places)} to ${clock(to, places)}`;
};
export const inView = (at: number, view: Range) => at >= view.from && at <= view.to;
export const trackName = (track: Track | 'mix') => (track === 'mix' ? 'Everything' : NAMES[track].label);

export function Choice({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className="state-layer h-8 cursor-pointer rounded-sm border border-outline-variant px-3 text-label-large text-on-surface-variant aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export /** Runs on every frame while the take plays, and once when it stops. */
function useFrames(playing: boolean, draw: () => void) {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    let frame = 0;
    const next = () => {
      latest.current();
      frame = requestAnimationFrame(next);
    };
    next();
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}

type MixContext = {
  scene: keyof Mix;
  mix: SceneMix;
  set: (id: Strip | SoundId, param: Param, value: number) => void;
  /** Settings just changed by someone else, as scene/id/param. */
  arrived: ReadonlySet<string>;
  /** While an earlier mix is heard, its settings show but don't move. */
  locked: boolean;
};
export const MixScene = createContext<MixContext | null>(null);

export function useSetting(id: Strip | SoundId, param: Param) {
  const { scene, mix, set, arrived, locked } = useContext(MixScene)!;
  return {
    value: setting(mix, id, param),
    set: (value: number) => set(id, param, Math.max(PARAMS[param].min, Math.min(PARAMS[param].max, value))),
    plain: plain(id, param),
    arrived: arrived.has(`${scene}/${id}/${param}`),
    locked,
  };
}

const signed = (value: number) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(Math.round(value * 10) / 10)} dB`;
export const pitch = (hz: number) => (hz >= 1000 ? `${Math.round(hz / 100) / 10} kHz` : `${Math.round(hz)} Hz`);
export function say(param: Param, value: number) {
  switch (param) {
    case 'level': return value <= PARAMS.level.min ? 'Off' : signed(value);
    case 'low': case 'mid': case 'high': case 'threshold': return signed(value);
    case 'lowCut': return value <= PARAMS.lowCut.min ? 'Off' : pitch(value);
    case 'highCut': return value >= PARAMS.highCut.max ? 'Off' : pitch(value);
    case 'midAt': return pitch(value);
    case 'ratio': return value <= 1 ? 'Off' : `${Math.round(value * 10) / 10} to 1`;
    case 'attack': case 'release': case 'delay': return `${Math.round(value)} ms`;
    case 'size': return `${Math.round(value * 10) / 10} s`;
    default: return `${Math.round(value)}%`;
  }
}

/** Heard in steps that each sound as big as the last, so these slide by proportion. */
const BY_PROPORTION: Param[] = ['lowCut', 'highCut', 'midAt', 'attack', 'release', 'size'];
const STEP: Partial<Record<Param, number>> = { level: 0.5, low: 0.5, mid: 0.5, high: 0.5, threshold: 0.5, ratio: 0.5 };

export function Setting({ id, param, label, of, upright = false, small = false }: { id: Strip | SoundId; param: Param; label: string; of: string; upright?: boolean; small?: boolean }) {
  const { value, set, plain: at, arrived, locked } = useSetting(id, param);
  const { min, max } = PARAMS[param];
  const even = BY_PROPORTION.includes(param);
  const shown = say(param, value);
  const slider = (
    <input
      type="range"
      aria-label={`${of} ${label.toLowerCase()}`}
      aria-valuetext={shown}
      min={even ? 0 : min}
      max={even ? 1 : max}
      step={even ? 0.005 : (STEP[param] ?? 1)}
      value={even ? Math.log(value / min) / Math.log(max / min) : value}
      disabled={locked}
      onChange={event => set(even ? min * (max / min) ** Number(event.target.value) : Number(event.target.value))}
      onDoubleClick={() => set(at)}
      className={upright ? styles.fader : styles.slider}
    />
  );
  if (upright) return slider;
  return (
    <label className={cn('grid items-center gap-2 rounded-xs text-label-medium text-on-surface-variant', small ? 'grid-cols-[minmax(0,1fr)_56px]' : 'grid-cols-[68px_minmax(0,1fr)_56px]', arrived && styles.arrived)} title="Double-click to put it back">
      {!small && label}
      {slider}
      <span className={cn('text-right whitespace-nowrap tabular-nums', value !== at && 'text-on-surface')}>{shown}</span>
    </label>
  );
}
