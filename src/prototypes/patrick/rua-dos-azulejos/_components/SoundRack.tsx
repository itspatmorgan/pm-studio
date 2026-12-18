// The chosen track's settings, in the order its sound goes through them.
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '@/systems/material/components/icon-button';
import { cn } from '@/systems/material/libraries/class-names';
import { SILENCE, soundDesk } from '../_lib/soundDesk';
import { EQ_AT, PARAMS, eqCurve, setting, type Param, type SoundId, type Strip } from '../_lib/soundMix';
import { NAMES, type Take } from '../_lib/soundTake';
import { COLORS, MixScene, Setting, pitch, say, useFrames, useSetting } from './SoundParts';
import styles from './SoundApp.module.css';

/** The quietest a meter shows. */
const FLOOR = -72;
const share = (dB: number) => `${Math.max(0, Math.min(1, (dB - FLOOR) / -FLOOR)) * 100}%`;

/** How loud a strip is now, with its loudest moment held for a second. */
export function Meter({ strip, upright = false }: { strip: Strip; upright?: boolean }) {
  const bar = useRef<HTMLSpanElement>(null);
  const top = useRef<HTMLSpanElement>(null);
  const held = useRef({ dB: SILENCE, at: 0 });
  useFrames(true, () => {
    if (!bar.current || !top.current) return;
    const { peak, level } = soundDesk().meter(strip);
    const now = performance.now();
    if (peak >= held.current.dB || now - held.current.at > 1000) held.current = { dB: Math.max(peak, held.current.dB - 1.5), at: peak >= held.current.dB ? now : held.current.at };
    bar.current.style[upright ? 'height' : 'width'] = share(level);
    top.current.style[upright ? 'bottom' : 'left'] = share(held.current.dB);
    top.current.style.opacity = held.current.dB > FLOOR ? '1' : '0';
  });
  return (
    <span aria-hidden className={cn('relative block overflow-hidden rounded-full bg-surface-container-highest', upright ? 'h-full w-1.5' : 'h-1.5 w-full')}>
      <span ref={bar} className={cn('absolute bottom-0 left-0 rounded-full', upright ? 'w-full' : 'h-full')} style={{ background: COLORS[strip] }} />
      <span ref={top} className={cn('absolute bg-on-surface', upright ? 'h-0.5 w-full' : 'h-full w-0.5')} />
    </span>
  );
}

function Card({ title, about, className, children, action }: { title: string; about?: string; className?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section aria-label={title} title={about} className={cn('flex min-w-0 flex-col gap-2 rounded-md bg-surface-container p-3', className)}>
      <div className="flex h-6 items-center justify-between gap-2">
        <h3 className="truncate text-title-small">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Rack({ take, strip, onStrip, sound, onSound }: { take: Take; strip: Strip; onStrip: (strip: Strip) => void; sound: SoundId | null; onSound: (sound: SoundId | null) => void }) {
  const name = NAMES[strip].label;
  const clip = sound && take.clips.find(each => each.id === sound);
  return (
    <section aria-label={`${name} settings`} className="flex shrink-0 flex-col gap-3 border-t border-outline-variant px-5 py-3">
      <div role="group" aria-label="Track" className="flex flex-wrap items-center gap-x-1">
        {take.strips.map(each => (
          <button
            key={each}
            type="button"
            aria-pressed={each === strip}
            title={NAMES[each].about}
            onClick={() => {
              onStrip(each);
              onSound(null);
            }}
            className="state-layer flex h-8 cursor-pointer items-center gap-2 rounded-full px-3 text-label-large text-on-surface-variant aria-pressed:bg-surface-container-highest aria-pressed:text-on-surface"
          >
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: COLORS[each] }} />
            {NAMES[each].label}
          </button>
        ))}
      </div>
      <div className={styles.rack}>
        {clip && (
          <Card title={clip.label} about="Only this recording, wherever it plays in this light" className={cn(styles.sound, 'ring-1 ring-outline ring-inset')} action={<IconButton icon="close" label="Back to the whole track" onClick={() => onSound(null)} className="-mr-1 size-8" />}>
            <Setting id={sound} param="level" label="Level" of={clip.label} />
            <Setting id={sound} param="highCut" label="High cut" of={clip.label} />
            {strip !== 'touch' && <Setting id={sound} param="send" label="Reverb" of={clip.label} />}
          </Card>
        )}
        {strip === 'reverb' && (
          <Card title="Space" about="How far the sound travels between the houses" className={styles.small}>
            <Setting id="reverb" param="size" label="Length" of={name} />
            <Setting id="reverb" param="delay" label="Delay" of={name} />
            <p className="text-body-small text-on-surface-variant">Each track has its own Reverb amount.</p>
          </Card>
        )}
        <Equalizer key={strip} strip={strip} />
        {strip !== 'reverb' && <Compression strip={strip} />}
        {strip !== 'reverb' && strip !== 'all' && strip !== 'touch' && (
          <Card title="Reverb" about="How much of this track comes back off the houses" className={styles.small} action={<IconButton icon="tune" label="Shape the reverb itself" onClick={() => { onStrip('reverb'); onSound(null); }} className="-mr-1 size-8" />}>
            <Setting id={strip} param="reverb" label="Amount" of={`${name} reverb`} />
            {!clip && strip !== 'street' && strip !== 'rain' && <p className="text-body-small text-on-surface-variant">Click a sound above to set it on its own.</p>}
          </Card>
        )}
        <Level strip={strip} />
      </div>
    </section>
  );
}

function Level({ strip }: { strip: Strip }) {
  const { value, arrived } = useSetting(strip, 'level');
  return (
    <Card title="Level" className={styles.level}>
      <div className={cn('flex min-h-0 flex-1 items-stretch justify-center gap-3 rounded-xs', arrived && styles.arrived)}>
        <Setting id={strip} param="level" label="Level" of={NAMES[strip].label} upright />
        <div className="h-28 self-center"><Meter strip={strip} upright /></div>
      </div>
      <p className="text-center text-label-medium text-on-surface tabular-nums">{say('level', value)}</p>
    </Card>
  );
}

function Compression({ strip }: { strip: Strip }) {
  const on = useSetting(strip, 'ratio').value > 1;
  const bar = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  useFrames(true, () => {
    const held = soundDesk().heldBack(strip);
    if (bar.current) bar.current.style.width = `${Math.min(1, held / 18) * 100}%`;
    if (text.current) text.current.textContent = held < 0.1 ? '0 dB' : `−${held.toFixed(1)} dB`;
  });
  const name = NAMES[strip].label;
  return (
    <Card title="Compression" about="Holds back the loudest moments, so the rest can come up with Level" className={styles.compression}>
      <Setting id={strip} param="ratio" label="Amount" of={`${name} compression`} />
      <div className={cn('flex flex-col gap-2 transition-opacity', !on && 'opacity-38')}>
        <Setting id={strip} param="threshold" label="Above" of={`${name} compression`} />
        <Setting id={strip} param="attack" label="Attack" of={`${name} compression`} />
        <Setting id={strip} param="release" label="Release" of={`${name} compression`} />
        <p className="grid grid-cols-[68px_minmax(0,1fr)_56px] items-center gap-2 text-label-medium text-on-surface-variant">
          Held back
          <span aria-hidden className="relative h-1.5 overflow-hidden rounded-full bg-surface-container-highest">
            <span ref={bar} className="absolute inset-y-0 right-0 rounded-full bg-primary" />
          </span>
          <span ref={text} className="text-right tabular-nums">0 dB</span>
        </p>
      </div>
    </Card>
  );
}

const [LOWEST, HIGHEST, RANGE] = [20, 20000, 18];
const across = (hz: number) => Math.log(hz / LOWEST) / Math.log(HIGHEST / LOWEST);
const hzAt = (x: number) => LOWEST * (HIGHEST / LOWEST) ** x;
const down = (dB: number) => 0.5 - dB / RANGE / 2;

type Handle = { label: string; at: Param | number; gain?: Param };
const HANDLES: Handle[] = [
  { label: 'Low cut', at: 'lowCut' },
  { label: 'Lows', at: EQ_AT.low, gain: 'low' },
  { label: 'Mids', at: 'midAt', gain: 'mid' },
  { label: 'Highs', at: EQ_AT.high, gain: 'high' },
  { label: 'High cut', at: 'highCut' },
];

/** The EQ as a curve you pull, over the sound that's going through it. */
function Equalizer({ strip }: { strip: Strip }) {
  const { scene, mix, set, arrived, locked } = useContext(MixScene)!;
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [held, setHeld] = useState<string | null>(null);
  const get = (param: Param) => setting(mix, strip, param);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize({ width: Math.round(entry!.contentRect.width), height: Math.round(entry!.contentRect.height) }));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const settings = mix[strip];
  const line = useMemo(() => {
    if (!size.width) return '';
    const points = Math.ceil(size.width / 3);
    const curve = eqCurve(settings, Float32Array.from({ length: points + 1 }, (_, i) => hzAt(i / points)));
    return [...curve].map((dB, i) => `${i ? 'L' : 'M'}${((i / points) * size.width).toFixed(1)} ${(Math.min(1.1, down(dB)) * size.height).toFixed(1)}`).join('');
  }, [settings, size]);

  const bins = useRef(new Uint8Array(1024));
  useFrames(true, () => {
    const surface = canvas.current;
    if (!surface || !size.width) return;
    if (surface.width !== size.width || surface.height !== size.height) [surface.width, surface.height] = [size.width, size.height];
    const ctx = surface.getContext('2d')!;
    soundDesk().pitches(strip, bins.current);
    ctx.clearRect(0, 0, size.width, size.height);
    ctx.fillStyle = COLORS[strip];
    ctx.beginPath();
    ctx.moveTo(0, size.height);
    for (let x = 0; x <= size.width; x += 2) {
      const [a, b] = [hzAt(x / size.width), hzAt((x + 2) / size.width)].map(hz => (hz / 22050) * bins.current.length) as [number, number];
      let most = 0;
      for (let bin = Math.floor(a); bin <= Math.max(a, b) && bin < bins.current.length; bin++) most = Math.max(most, bins.current[bin]!);
      ctx.lineTo(x, size.height - (most / 255) * size.height * 0.9);
    }
    ctx.lineTo(size.width, size.height);
    ctx.fill();
  });

  const move = (handle: Handle, hz: number | null, dB: number | null) => {
    if (locked) return;
    const within = (param: Param, value: number) => Math.max(PARAMS[param].min, Math.min(PARAMS[param].max, value));
    if (typeof handle.at === 'string' && hz !== null) set(strip, handle.at, within(handle.at, Math.round(hz)));
    if (handle.gain && dB !== null) set(strip, handle.gain, within(handle.gain, Math.round(dB * 2) / 2));
  };
  const drag = (handle: Handle) => (event: React.PointerEvent) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { left, top, width, height } = box.current!.getBoundingClientRect();
    move(handle, hzAt(Math.max(0, Math.min(1, (event.clientX - left) / width))), (0.5 - (event.clientY - top) / height) * 2 * RANGE);
  };
  const onKey = (handle: Handle) => (event: React.KeyboardEvent) => {
    const hz = typeof handle.at === 'string' ? get(handle.at) : handle.at;
    const aside = event.key === 'ArrowLeft' ? 1 / 1.06 : event.key === 'ArrowRight' ? 1.06 : 0;
    const up = event.key === 'ArrowUp' ? 0.5 : event.key === 'ArrowDown' ? -0.5 : 0;
    if (!aside && !up) return;
    event.preventDefault();
    event.stopPropagation();
    if (aside) move(handle, hz * aside, null);
    else if (handle.gain) move(handle, null, get(handle.gain) + up);
    else move(handle, hz * (up > 0 ? 1.06 : 1 / 1.06), null);
  };
  const words = (handle: Handle) => {
    const at = typeof handle.at === 'string' ? get(handle.at) : handle.at;
    if (!handle.gain) return say(handle.at as Param, at);
    return `${say(handle.gain, get(handle.gain))}${handle.at === 'midAt' ? ` at ${pitch(at)}` : ''}`;
  };

  return (
    <Card title="EQ" className={styles.eq}>
      <div ref={box} className="relative min-h-28 flex-1 touch-none overflow-hidden rounded-sm bg-surface-container-low">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full opacity-25" />
        <svg aria-hidden className="absolute inset-0 size-full">
          {[100, 1000, 10000].map(hz => (
            <line key={hz} x1={`${across(hz) * 100}%`} x2={`${across(hz) * 100}%`} y1="0" y2="100%" stroke="var(--color-outline-variant)" strokeWidth={0.5} />
          ))}
          <line x1="0" x2="100%" y1="50%" y2="50%" stroke="var(--color-outline-variant)" strokeWidth={0.5} />
          <path d={line} fill="none" stroke={COLORS[strip]} strokeWidth={2} />
        </svg>
        {[100, 1000, 10000].map(hz => (
          <span key={hz} aria-hidden className="absolute bottom-0.5 pl-1 text-label-small whitespace-nowrap text-on-surface-variant" style={{ left: `${across(hz) * 100}%` }}>
            {pitch(hz)}
          </span>
        ))}
        {HANDLES.map(handle => {
          const at = typeof handle.at === 'string' ? get(handle.at) : handle.at;
          const changed = handle.gain ? get(handle.gain) !== 0 : at !== PARAMS[handle.at as Param].plain;
          const news = [handle.at, handle.gain].some(param => arrived.has(`${scene}/${strip}/${param}`));
          return (
            <button
              key={handle.label}
              type="button"
              role="slider"
              aria-label={`${NAMES[strip].label} ${handle.label.toLowerCase()}`}
              aria-valuenow={handle.gain ? get(handle.gain) : Math.round(at)}
              aria-valuetext={words(handle)}
              aria-disabled={locked}
              title={`${handle.label}. Drag it, or double-click to put it back.`}
              onPointerDown={event => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setHeld(handle.label);
              }}
              onPointerMove={drag(handle)}
              onKeyDown={onKey(handle)}
              onFocus={() => setHeld(handle.label)}
              onBlur={() => setHeld(null)}
              onDoubleClick={() => move(handle, typeof handle.at === 'string' ? PARAMS[handle.at].plain : null, 0)}
              className={cn('absolute grid size-8 -translate-1/2 cursor-grab place-items-center rounded-full active:cursor-grabbing', news && styles.arrived)}
              style={{ left: `clamp(12px, ${across(at) * 100}%, 100% - 12px)`, top: `${(handle.gain ? down(get(handle.gain)) : 0.5) * 100}%` }}
            >
              <span className={cn('size-3.5 border-2', handle.gain ? 'rounded-full' : 'rounded-xs')} style={{ borderColor: COLORS[strip], background: changed || held === handle.label ? COLORS[strip] : 'var(--color-surface)' }} />
            </button>
          );
        })}
      </div>
      <dl className="flex flex-wrap gap-x-3 gap-y-0.5 text-label-medium text-on-surface-variant">
        {HANDLES.map(handle => (
          <div key={handle.label} className="flex gap-1 whitespace-nowrap">
            <dt>{handle.label}</dt>
            <dd className="text-on-surface tabular-nums">{words(handle)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
