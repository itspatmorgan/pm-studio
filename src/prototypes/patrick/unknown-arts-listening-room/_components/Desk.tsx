import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { Disc } from '../_records/record';
import { ROOM, isPlain, moved, stands, trimTo, type Fader, type Faders } from '../_lib/automation';
import { still } from '../_lib/gl';
import { Icon } from './Icon';
import { About } from './Strip';
import css from './desk.module.css';

type Props = {
  /** Its own element. Whoever draws the room draws the metal under it, in the room's light. */
  place: RefObject<HTMLElement | null>;
  record: Disc;
  /** Paused. */
  held: boolean;
  /** How far through the record is, 0 to 1. Whoever keeps time sets it. */
  through: RefObject<number>;
  volume: number;
  open: boolean;
  faders: Faders;
  /** Whether the instruments have been handed over yet, or could not be. */
  ready: 'no' | 'yes' | 'failed';
  onOpen(open: boolean): void;
  onFaders(next: Faders): void;
  onToggle(): void;
  onStop(): void;
  onChoose(): void;
  onAbout(): void;
  onSeek(to: number): void;
  onVolume(level: number): void;
};
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/**
 * The controls, as one piece of hi-fi at the bottom of the view: a narrow strip with play, stop and the song, and under
 * its lid a small mixing desk, whose faders ride by themselves until you take hold of one. It comes when you move and goes when you listen. Open, it stays until you close it.
 */
export function Desk({ place, record, held: paused, through, volume, open, faders, ready, onOpen, onFaders, onToggle, onStop, onChoose, onAbout, onSeek, onVolume }: Props) {
  const line = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLTimeElement>(null);
  const seeking = useRef(false);
  const level = useRef<HTMLInputElement>(null);
  const loudness = useRef<HTMLDivElement>(null);
  /** Whether the volume is out. */
  const [turning, setTurning] = useState(false);
  const [stirred, setStirred] = useState(true);
  const now = useRef(faders);
  now.current = faders;
  const glide = useRef(0);
  const rack = useRef<HTMLDivElement>(null);
  /** The fader under your hand, and where along it your hand is. */
  const grip = useRef<{ id: string; there: number | null } | null>(null);

  useEffect(() => {
    const tell = () => {
      const at = seeking.current ? Number(line.current!.value) : through.current;
      if (line.current) {
        line.current.value = String(at);
        line.current.style.setProperty('--at', String(at));
        line.current.setAttribute('aria-valuetext', `${clock(at * record.seconds)} of ${clock(record.seconds)}`);
      }
      if (time.current) time.current.textContent = `${clock(at * record.seconds)} / ${clock(record.seconds)}`;
    };
    tell();
    const every = window.setInterval(tell, 200);
    return () => window.clearInterval(every);
  }, [record, through]);

  useEffect(() => {
    let rest = 0;
    const stir = () => {
      setStirred(true);
      window.clearTimeout(rest);
      rest = window.setTimeout(() => setStirred(false), 3200);
    };
    stir();
    const kinds = ['pointermove', 'pointerdown', 'keydown'] as const;
    for (const kind of kinds) window.addEventListener(kind, stir);
    return () => {
      window.clearTimeout(rest);
      for (const kind of kinds) window.removeEventListener(kind, stir);
    };
  }, []);
  useEffect(() => () => window.cancelAnimationFrame(glide.current), []);
  useEffect(() => {
    if (!turning) return;
    level.current?.focus({ preventScroll: true });
    // It goes when you turn to anything else.
    const away = (event: Event) => !loudness.current?.contains(event.target as Node) && setTurning(false);
    window.addEventListener('pointerdown', away, true);
    window.addEventListener('focusin', away);
    return () => {
      window.removeEventListener('pointerdown', away, true);
      window.removeEventListener('focusin', away);
    };
  }, [turning]);

  const channels = [...record.desk.channels, { id: ROOM, name: 'Room', holds: 'sky', what: 'the skylight' }];
  const set = (id: string, change: Partial<Fader>) => {
    window.cancelAnimationFrame(glide.current);
    onFaders({ ...now.current, [id]: { ...now.current[id]!, ...change } });
  };
  const setting = useRef(set);
  setting.current = set;

  // The faders ride. The orange mark is where the song's own move has each one, and the cap goes with it, by whatever
  // you have done to it. One in your hand stays in your hand while the mark goes on moving.
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const ride = () => {
      const at = through.current * record.seconds;
      for (const el of rack.current?.querySelectorAll<HTMLElement>('[data-of]') ?? []) {
        const id = el.dataset.of!;
        const fader = now.current[id];
        if (!fader) continue;
        const move = moved(record, id, at);
        const held = grip.current?.id === id ? grip.current.there : null;
        if (held !== null && fader.trim !== 0) {
          const trim = trimTo(move, held);
          if (Math.abs(trim - fader.trim) > 0.004) setting.current(id, { trim });
        }
        const there = held !== null && fader.trim !== 0 ? held : stands(move, fader.trim);
        el.style.setProperty('--mark', move.toFixed(4));
        el.style.setProperty('--at', there.toFixed(4));
        el.style.setProperty('--live', (fader.off ? 0 : Math.min(1, there * 1.3)).toFixed(3));
        const input = el.querySelector('input');
        if (input && grip.current?.id !== id) input.value = String(there);
      }
      frame = window.requestAnimationFrame(ride);
    };
    ride();
    return () => window.cancelAnimationFrame(frame);
  }, [open, record, through]);

  /** Every fader travels back to the song's own moves together, as on a desk with motors in it. */
  const home = (only?: string) => {
    window.cancelAnimationFrame(glide.current);
    const from = now.current;
    const began = performance.now();
    const step = () => {
      const t = still() ? 1 : Math.min(1, (performance.now() - began) / 700);
      const eased = 1 - (1 - t) ** 3;
      onFaders(
        Object.fromEntries(
          Object.entries(from).map(([id, fader]) => {
            if (only && id !== only) return [id, now.current[id]!];
            const start = fader.off ? -1 : fader.trim;
            return [id, { trim: t === 1 ? 0 : start * (1 - eased), off: false }];
          }),
        ),
      );
      if (t < 1) glide.current = window.requestAnimationFrame(step);
    };
    step();
  };

  return (
    <section
      ref={place}
      className={css.desk}
      aria-label="Player"
      data-light={record.light}
      data-out={stirred || paused || open || turning || undefined}
      data-open={open || undefined}
      onKeyDown={event => {
        // The arrow keys here move what is under them, and not your head.
        if (event.key.startsWith('Arrow')) event.stopPropagation();
        if (event.key === 'Escape' && (turning || open)) {
          event.stopPropagation();
          if (!turning) return onOpen(false);
          event.currentTarget.querySelector<HTMLElement>('[aria-controls=volume]')?.focus();
          setTurning(false);
        }
      }}
    >
      <div className={css.body}>
        <div className={css.lid} inert={!open} id="mixing-desk" role="group" aria-label="Mixing desk">
            <div className={css.inside}>
              <div className={css.channels} ref={rack}>
                {channels.map(({ id, name, holds, what }) => {
                  const { trim, off } = faders[id]!;
                  const change = Math.round(Math.abs(trim) * 100);
                  return (
                    <div key={id} className={css.channel} data-off={off || undefined} data-yours={trim !== 0 || undefined} data-of={id} data-holds={holds}>
                      <div className={css.slot}>
                        <span className={css.cap} />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.005}
                          defaultValue={0.5}
                          aria-label={`${name}, which holds up ${what}`}
                          aria-valuetext={off ? 'Off' : change === 0 ? (id === ROOM ? 'As mixed' : 'Moving with the song') : trim < 0 ? `Turned down ${change}%` : `Turned up ${change}%`}
                          onPointerDown={() => (grip.current = { id, there: null })}
                          onPointerUp={() => (grip.current = null)}
                          onPointerCancel={() => (grip.current = null)}
                          onLostPointerCapture={() => (grip.current = null)}
                          onChange={event => {
                            const there = Number(event.currentTarget.value);
                            const move = moved(record, id, through.current * record.seconds);
                            // Under a hand it settles into the mark as it passes, and rides with the song again.
                            const caught = !!grip.current && Math.abs(there - move) < 0.03;
                            if (grip.current) grip.current.there = there;
                            set(id, { trim: caught ? 0 : trimTo(move, there), off: false });
                          }}
                          onDoubleClick={() => home(id)}
                        />
                      </div>
                      <button type="button" role="switch" aria-checked={!off} aria-label={name} className={css.name} onClick={() => set(id, { off: !off })}>
                        <i />
                        <span>
                          {name}
                          <em>{what}</em>
                        </span>
                      </button>
                    </div>
                  );
                })}
                {ready === 'failed' && <p role="alert">The instruments didn’t load. Close the desk and open it to try again.</p>}
              </div>
            </div>
        </div>
        <div className={css.rail}>
          <button type="button" aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play' : 'Pause'} onClick={onToggle}>
            <Icon of={paused ? 'play' : 'pause'} />
          </button>
          <button type="button" className={css.apart} aria-label="Stop" title="Stop" onClick={onStop}>
            <Icon of="stop" />
          </button>
          <div className={css.song}>
            <img src={record.cover} alt="" />
            <strong>{record.title}</strong>
            <span role="status">{open && ready === 'no' ? 'Bringing in the instruments' : 'Patrick Morgan'}</span>
            <time ref={time} />
            <input
              ref={line}
              className={css.line}
              type="range"
              min={0}
              max={1}
              step={0.001}
              defaultValue={0}
              aria-label="Where you are in the song"
              onPointerDown={() => (seeking.current = true)}
              onChange={event => {
                event.currentTarget.style.setProperty('--at', event.currentTarget.value);
                if (!seeking.current) onSeek(Number(event.currentTarget.value));
              }}
              onPointerUp={event => {
                seeking.current = false;
                onSeek(Number(event.currentTarget.value));
              }}
              onPointerCancel={() => (seeking.current = false)}
            />
          </div>
          {/* The volume stands up over its own button, so nothing else on the strip moves or goes. */}
          <div ref={loudness} className={css.volume}>
            <button type="button" aria-label="Volume" title="Volume" aria-expanded={turning} aria-controls="volume" onClick={() => setTurning(!turning)}>
              <Icon of="volume" />
            </button>
            <div className={css.level} data-out={turning || undefined} inert={!turning}>
              <input ref={level} type="range" id="volume" aria-label="Volume" aria-orientation="vertical" min={0} max={1} step={0.01} value={volume} style={{ '--at': volume } as CSSProperties} onChange={event => onVolume(Number(event.currentTarget.value))} />
            </div>
          </div>
          <button type="button" aria-label="Mix" title="Mix" aria-expanded={open} aria-controls="mixing-desk" onClick={() => onOpen(!open)}>
            <Icon of="faders" />
          </button>
          <button type="button" aria-label="Records" title="Records" onClick={onChoose}>
            <Icon of="records" />
          </button>
          {/* One place for two: with the desk open it is the desk's own reset. That is still there with nothing to undo, so that you know it can be. */}
          {open ? (
            <button type="button" aria-label="Reset the mix" title="Reset the mix" aria-disabled={isPlain(faders)} onClick={() => !isPlain(faders) && home()}>
              <Icon of="reset" />
            </button>
          ) : (
            <About onOpen={onAbout} />
          )}
        </div>
      </div>
    </section>
  );
}
