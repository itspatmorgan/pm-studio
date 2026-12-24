import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { Disc } from '../_data/records';
import { still } from '../_lib/gl';
import { Icon } from './Icon';
import css from './desk.module.css';

/** Where a fader stands: 100 is as Patrick mixed it. `off` is its button, so a level is kept while it is off. */
export type Fader = { at: number; off: boolean };
export type Faders = Record<string, Fader>;
export const ROOM = 'room';
const PLAIN: Fader = { at: 100, off: false };
/** How far each goes. The room's own goes much further past the mark than an instrument does: that is where the fun is. */
const most = (id: string) => (id === ROOM ? 400 : 125);
export const plainFaders = (record: Disc): Faders => Object.fromEntries([...(record.desk?.channels ?? []), { id: ROOM }].map(({ id }) => [id, PLAIN]));
export const isPlain = (faders: Faders) => Object.values(faders).every(({ at, off }) => at === 100 && !off);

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
  onSeek(to: number): void;
  onVolume(level: number): void;
};
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/**
 * The controls, as one piece of hi-fi at the bottom of the view: a narrow strip with play, stop and the song, and under
 * its lid a small mixing desk. It comes when you move and goes when you listen. Open, it stays until you close it.
 */
export function Desk({ place, record, held: paused, through, volume, open, faders, ready, onOpen, onFaders, onToggle, onStop, onChoose, onSeek, onVolume }: Props) {
  const line = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const seeking = useRef(false);
  const [stirred, setStirred] = useState(true);
  const now = useRef(faders);
  now.current = faders;
  const glide = useRef(0);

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

  const set = (id: string, change: Partial<Fader>) => {
    window.cancelAnimationFrame(glide.current);
    onFaders({ ...now.current, [id]: { ...now.current[id]!, ...change } });
  };
  /** Every fader travels home together, as on a desk with motors in it. */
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
            const start = fader.off ? 0 : fader.at;
            return [id, { at: t === 1 ? 100 : start + (100 - start) * eased, off: false }];
          }),
        ),
      );
      if (t < 1) glide.current = window.requestAnimationFrame(step);
    };
    step();
  };

  const channels = record.desk && [...record.desk.channels, { id: ROOM, name: 'Room', what: 'the air' }];
  return (
    <section
      ref={place}
      className={css.desk}
      aria-label="Player"
      data-light={record.light}
      data-out={stirred || paused || open || undefined}
      data-open={open || undefined}
      onKeyDown={event => {
        // The arrow keys here move what is under them, and not your head.
        if (event.key.startsWith('Arrow')) event.stopPropagation();
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          onOpen(false);
        }
      }}
    >
      <div className={css.body}>
        {channels && (
          <div className={css.lid} inert={!open} id="mixing-desk" role="group" aria-label="Mixing desk">
            <div className={css.inside}>
              <div className={css.channels}>
                {channels.map(({ id, name, what }) => {
                  const { at, off } = faders[id]!;
                  return (
                    <div key={id} className={css.channel} data-off={off || undefined} style={{ '--at': at / most(id), '--mark': 100 / most(id), '--live': `var(--live-${id}, 1)` } as CSSProperties} data-of={id}>
                      <div className={css.slot}>
                        <span className={css.cap} />
                        <input
                          type="range"
                          min={0}
                          max={most(id)}
                          step={1}
                          value={Math.round(at)}
                          aria-label={`${name}, which holds up ${what}`}
                          aria-valuetext={off ? 'Off' : Math.round(at) === 100 ? 'As mixed' : `${Math.round(at)}%`}
                          onChange={event => {
                            const to = Number(event.currentTarget.value);
                            // Under a hand it settles into the mark as it passes. Keys go one step at a time, so they don't.
                            const drawn = event.currentTarget.matches(':active');
                            set(id, { at: drawn && Math.abs(to - 100) < most(id) * 0.035 ? 100 : to, off: false });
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
                <div className={css.end}>
                  <button type="button" disabled={isPlain(faders)} onClick={() => home()}>
                    Patrick’s mix
                  </button>
                  <p role="status">{ready === 'failed' ? 'The instruments didn’t load. Close the desk and open it to try again.' : ready === 'no' ? 'Bringing in the instruments' : ''}</p>
                </div>
              </div>
            </div>
          </div>
        )}
        <div className={css.rail}>
          <button type="button" aria-label={paused ? 'Play' : 'Pause'} onClick={onToggle}>
            <Icon of={paused ? 'play' : 'pause'} />
          </button>
          <button type="button" aria-label="Stop" onClick={onStop}>
            <Icon of="stop" />
          </button>
          <div className={css.song}>
            <strong>{record.title}</strong>
            <span ref={time} />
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
          <label className={css.volume}>
            <Icon of="volume" />
            <input type="range" aria-label="Volume" min={0} max={1} step={0.01} value={volume} style={{ '--at': volume } as CSSProperties} className={css.line} onChange={event => onVolume(Number(event.currentTarget.value))} />
          </label>
          <button type="button" className={css.said} aria-label="Records" onClick={onChoose}>
            <Icon of="records" />
            <span>Records</span>
          </button>
          {channels && (
            <button type="button" className={css.said} aria-label="Mix" aria-expanded={open} aria-controls="mixing-desk" onClick={() => onOpen(!open)}>
              <Icon of="faders" />
              <span>Mix</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
