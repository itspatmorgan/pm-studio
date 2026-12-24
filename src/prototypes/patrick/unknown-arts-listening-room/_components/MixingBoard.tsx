// The desk where the room's sound is tuned, laid out as an arrangement: the hall recording and each part of the record
// on its own track, with what they sound like drawn out. It plays through the same chain as the Listening Room, from the same
// mix (_lib/sharedRoomMix.ts): what is moved here is saved to the mix's file, and what is changed in the file shows up
// here, lit for a moment, while it plays.
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { LOOP } from '../_data/flood';
import hall from '../hosted-media/found/gallery-murmur.m4a';
import { Listening } from '../_lib/listening';
import { BIN, peaksOf } from '../_lib/peaks';
import { GROUPS, HALL_SECONDS, KEYS, PARAMS, kept, type Cut, type Param, type RoomMix } from '../_lib/roomMix';
import { sharedRoomMix, useRoomMix, type Part } from '../_lib/sharedRoomMix';
import { STEM_FILES, STEM_IDS, type Stems, type StemId } from '../_lib/stems';
import css from './mixing.module.css';

type TrackId = 'room' | StemId;
const TRACKS: { id: TrackId; name: string; colour: string }[] = [
  { id: 'room', name: 'Room', colour: '#c9b78a' },
  { id: 'piano', name: 'Piano', colour: '#8fb8d8' },
  { id: 'guitar', name: 'Guitar', colour: '#a5cf9a' },
  { id: 'percussion', name: 'Percussion', colour: '#e0a27c' },
  { id: 'bass', name: 'Bass', colour: '#b69ad6' },
  { id: 'strings', name: 'Strings', colour: '#e3c66a' },
  { id: 'reverb', name: 'Reverb return', colour: '#9cc9c4' },
  { id: 'delay', name: 'Delay return', colour: '#d6a0b8' },
];
/** The take the desk plays: the room alone, then the needle comes down, the record plays its minute, and the room returns. */
const NEEDLE = 20;
const LIFT = NEEDLE + LOOP;
const TOTAL = LIFT + 16;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`;
const shown = (key: Param, value: number) => {
  const { unit, step } = PARAMS[key];
  const text = step < 1 ? value.toFixed(1) : String(Math.round(value));
  return `${unit === 'dB' && value > 0 ? '+' : ''}${text} ${unit}`;
};
const levelOf = (id: TrackId): Param => (id === 'room' ? 'room.level' : `stem.${id}`);

/** A canvas that draws itself again whenever its size or anything in `watch` changes. */
function Paint({ paint, watch, className }: { paint: (pen: CanvasRenderingContext2D, wide: number, high: number) => void; watch: unknown[]; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(paint);
  latest.current = paint;
  const draw = useCallback(() => {
    const el = canvas.current;
    if (!el) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const wide = el.clientWidth;
    const high = el.clientHeight;
    if (!wide || !high) return;
    el.width = wide * ratio;
    el.height = high * ratio;
    const pen = el.getContext('2d')!;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, wide, high);
    latest.current(pen, wide, high);
  }, []);
  useEffect(() => {
    const watcher = new ResizeObserver(draw);
    if (canvas.current) watcher.observe(canvas.current);
    return () => watcher.disconnect();
  }, [draw]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(draw, watch);
  return <canvas ref={canvas} className={className} />;
}

/** Draws a stretch of peaks as a waveform about the middle of a box. */
function wave(pen: CanvasRenderingContext2D, peaks: Float32Array, x0: number, x1: number, high: number, scale: number, at: (x: number) => number) {
  const mid = high / 2;
  pen.beginPath();
  for (let x = Math.ceil(x0); x < x1; x++) {
    const a = Math.max(0, Math.floor(at(x)));
    const b = Math.max(a + 1, Math.floor(at(x + 1)));
    let peak = 0;
    for (let i = a; i < b && i < peaks.length; i++) if (peaks[i]! > peak) peak = peaks[i]!;
    const tall = Math.max(0.5, Math.min(mid - 1, peak * scale * mid));
    pen.rect(x, mid - tall, 1, tall * 2);
  }
  pen.fill();
}

function Fader({ id, mix, arrived }: { id: Param; mix: RoomMix; arrived: ReadonlySet<Part> }) {
  const { label, min, max, step, plain } = PARAMS[id];
  return (
    <label className={`${css.fader} ${arrived.has(id) ? css.arrived : ''}`}>
      <span>
        {label}
        <output>{shown(id, mix[id])}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={mix[id]}
        aria-valuetext={shown(id, mix[id])}
        title={`Double-click to put back at ${shown(id, plain)}`}
        onChange={event => sharedRoomMix.set(id, Number(event.currentTarget.value))}
        onDoubleClick={() => sharedRoomMix.set(id, plain)}
      />
    </label>
  );
}

export function MixingBoard() {
  const { mix, cuts, status, problem, arrived } = useRoomMix();
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<TrackId>('room');
  const [solo, setSolo] = useState<TrackId[]>([]);
  const [muted, setMuted] = useState<TrackId[]>([]);
  const [peaks, setPeaks] = useState<Partial<Record<TrackId, Float32Array>>>({});
  const [chosen, setChosen] = useState<Cut | null>(null);
  const sound = useRef<Listening | null>(null);
  const stems = useRef<{ song: Stems; ready: Promise<void> } | null>(null);
  const timers = useRef<number[]>([]);
  /** Where the take is: where it was started from and when, or where it rests. */
  const run = useRef({ from: 0, at: 0, going: false, turn: 0 });
  const head = useRef<HTMLDivElement>(null);
  const clipHead = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const meters = useRef<Partial<Record<TrackId, HTMLElement | null>>>({});
  const state = useRef({ mix, cuts, solo, muted });
  state.current = { mix, cuts, solo, muted };

  useEffect(() => {
    let here = true;
    void peaksOf(hall).then(found => here && setPeaks(now => ({ ...now, room: found })));
    for (const id of STEM_IDS) void peaksOf(STEM_FILES[id]).then(found => here && setPeaks(now => ({ ...now, [id]: found })));
    return () => {
      here = false;
    };
  }, []);

  const audible = (id: TrackId, s = state.current) => (s.solo.length ? s.solo.includes(id) : !s.muted.includes(id));
  /** Sets what is playing as the mix and the mute and solo keys say. */
  const balance = useCallback((glide = 0.05) => {
    const s = state.current;
    sound.current?.shape(s.mix, s.cuts);
    sound.current?.murmur.listen(audible('room', s));
    const song = stems.current?.song;
    if (song) for (const id of STEM_IDS) song.mix(id, audible(id, s) ? s.mix[`stem.${id}`] / 100 : 0, 0, glide);
  }, []);
  useEffect(() => balance(), [mix, cuts, solo, muted, balance]);

  // In case the file changed while this window was out of sight.
  useEffect(() => {
    window.addEventListener('focus', sharedRoomMix.sync);
    return () => window.removeEventListener('focus', sharedRoomMix.sync);
  }, []);

  const now = () => (run.current.going ? Math.min(TOTAL, run.current.from + (performance.now() - run.current.at) / 1000) : run.current.from);
  const halt = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    run.current = { from: now(), at: 0, going: false, turn: run.current.turn + 1 };
    sound.current?.murmur.hush();
    stems.current?.song.stop();
    setPlaying(false);
  }, []);
  const play = useCallback(
    (from: number) => {
      halt();
      if (from >= TOTAL - 0.1) from = 0;
      const { mix: m, cuts: c } = state.current;
      const desk = (sound.current ??= new Listening(hall, m, c));
      desk.wake();
      const room = desk.murmur;
      if (!stems.current) {
        const song = desk.record();
        song.volume(0.7);
        stems.current = { song, ready: song.load() };
      }
      const { song, ready } = stems.current;
      const turn = ++run.current.turn;
      run.current = { from, at: performance.now(), going: true, turn };
      const inSong = from >= NEEDLE && from < LIFT;
      room.seek(from);
      room.present(!inSong, true);
      const startSong = () =>
        void ready.then(() => {
          if (run.current.turn !== turn) return;
          const at = Math.max(0, now() - NEEDLE);
          if (at >= LOOP) return;
          // From before the needle, the record comes forward as it does in the Listening Room; from further on, it's already here.
          if (at < 0.5) desk.speakers.arrive(state.current.mix);
          else desk.speakers.settle(state.current.mix);
          song.start(at, false);
          if (from < NEEDLE) room.present(false);
          balance(0);
        });
      const later = (seconds: number, what: () => void) => timers.current.push(window.setTimeout(what, Math.max(0, seconds) * 1000));
      if (from < NEEDLE)
        later(NEEDLE - from, startSong);
      else if (inSong) startSong();
      if (from < LIFT)
        later(LIFT - from, () => {
          song.stop();
          room.present(true);
        });
      later(TOTAL - from, () => {
        halt();
        run.current.from = 0;
      });
      balance(0);
      setPlaying(true);
    },
    [balance, halt],
  );

  // The playhead, the clock and the meters.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const at = now();
      if (head.current) head.current.style.left = `${(at / TOTAL) * 100}%`;
      if (time.current) time.current.textContent = clock(at);
      const place = sound.current?.murmur.place();
      if (clipHead.current) {
        // Where the hall recording itself is: back from what is kept to the whole of it.
        let source = -1;
        if (place && run.current.going) {
          let left = place.at;
          for (const [a, b] of kept(state.current.mix, state.current.cuts)) {
            if (left <= b - a) {
              source = a + left;
              break;
            }
            left -= b - a;
          }
        }
        clipHead.current.style.display = source < 0 ? 'none' : 'block';
        clipHead.current.style.left = `${(source / HALL_SECONDS) * 100}%`;
      }
      const song = stems.current?.song;
      const levels = song?.playing ? song.levels() : null;
      for (const { id } of TRACKS) {
        const el = meters.current[id];
        if (!el) continue;
        const level = id === 'room' ? Math.max(0, ((sound.current?.murmur.meter() ?? -90) + 60) / 60) : (levels?.[id] ?? 0);
        el.style.width = `${Math.min(100, level * 100)}%`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      timers.current.forEach(window.clearTimeout);
      stems.current?.song.dispose();
      sound.current?.dispose();
      stems.current = null;
      sound.current = null;
    };
  }, []);

  const toggle = (list: TrackId[], id: TrackId) => (list.includes(id) ? list.filter(each => each !== id) : [...list, id]);
  const seek = (event: ReactPointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const to = Math.min(TOTAL, Math.max(0, ((event.clientX - box.left) / box.width) * TOTAL));
    if (run.current.going) play(to);
    else run.current.from = to;
  };

  // The room's recording as it is played: what is kept, end to end.
  const roomPlayed = useMemo(() => {
    const full = peaks.room;
    if (!full) return null;
    const parts = kept(mix, cuts).map(([a, b]) => full.subarray(Math.floor(a / BIN), Math.floor(b / BIN)));
    const out = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0));
    let at = 0;
    for (const part of parts) {
      out.set(part, at);
      at += part.length;
    }
    return out;
  }, [peaks.room, mix['room.from'], mix['room.to'], cuts]);

  const paintTrack = (id: TrackId, colour: string) => (pen: CanvasRenderingContext2D, wide: number, high: number) => {
    const x = (seconds: number) => (seconds / TOTAL) * wide;
    const from = id === 'room' ? 0 : NEEDLE;
    const to = id === 'room' ? TOTAL : LIFT;
    pen.fillStyle = colour;
    pen.globalAlpha = audible(id, { mix, cuts, solo, muted }) ? 1 : 0.35;
    pen.fillRect(x(from), 1, x(to) - x(from), high - 2);
    pen.fillStyle = '#00000099';
    if (id === 'room') {
      if (roomPlayed?.length) wave(pen, roomPlayed, 0, wide, high, 3.4 * 10 ** (mix['room.level'] / 20), px => ((((px / wide) * TOTAL) / BIN) % roomPlayed.length));
      // How much of the room is left as the record comes and goes.
      const under = mix['handover.under'] / 100;
      pen.beginPath();
      for (let px = 0; px <= wide; px++) {
        const t = (px / wide) * TOTAL;
        const there = t < NEEDLE ? 1 : t < LIFT ? under + (1 - under) * Math.exp(-(t - NEEDLE) / (mix['handover.fadeOut'] / 3)) : 1 - (1 - under) * Math.exp(-(t - LIFT) / (mix['handover.fadeIn'] / 3));
        pen.lineTo(px, 3 + (1 - there) * (high - 6));
      }
      pen.strokeStyle = '#b3261e';
      pen.lineWidth = 1.5;
      pen.stroke();
    } else {
      const stem = peaks[id];
      if (stem) wave(pen, stem, x(NEEDLE), x(LIFT), high, 1.6 * (mix[`stem.${id}`] / 100), px => ((px / wide) * TOTAL - NEEDLE) / BIN);
      // How far forward the record has come.
      const first = mix['music.first'] / 100;
      pen.beginPath();
      for (let px = Math.ceil(x(NEEDLE)); px <= x(LIFT); px++) {
        const near = 1 - (1 - first) * Math.exp(-((px / wide) * TOTAL - NEEDLE) / (mix['music.arrive'] / 3));
        pen.lineTo(px, 3 + (1 - near) * (high - 6));
      }
      pen.strokeStyle = '#b3261e';
      pen.lineWidth = 1.5;
      pen.stroke();
    }
    pen.globalAlpha = 1;
  };

  // The clip view: the whole hall recording, with what is kept of it.
  const clip = useRef<HTMLDivElement>(null);
  const secondsAt = (clientX: number) => {
    const box = clip.current!.getBoundingClientRect();
    return Math.min(HALL_SECONDS, Math.max(0, ((clientX - box.left) / box.width) * HALL_SECONDS));
  };
  const drag = (begin: ReactPointerEvent<HTMLElement>, moved: (seconds: number) => void) => {
    begin.preventDefault();
    begin.stopPropagation();
    const move = (event: PointerEvent) => moved(secondsAt(event.clientX));
    const done = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', done);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', done);
  };
  const pct = (seconds: number) => `${(seconds / HALL_SECONDS) * 100}%`;
  const from = Math.min(mix['room.from'], mix['room.to']);
  const to = Math.max(mix['room.from'], mix['room.to']);
  const used = kept(mix, cuts).reduce((sum, [a, b]) => sum + (b - a), 0);
  const track = TRACKS.find(each => each.id === picked)!;

  return (
    <main
      className={css.desk}
      onKeyDown={event => {
        if (event.key !== ' ' || (event.target as HTMLElement).tagName === 'BUTTON') return;
        event.preventDefault();
        if (playing) halt();
        else play(now());
      }}
      tabIndex={-1}
    >
      <header className={css.bar}>
        <h1>Sound Design</h1>
        <button type="button" className={css.play} aria-pressed={playing} aria-label={playing ? 'Stop' : 'Play'} onClick={() => (playing ? halt() : play(now()))}>
          {playing ? '■' : '▶'}
        </button>
        <button
          type="button"
          className={css.small}
          aria-label="Back to the start"
          onClick={() => {
            if (playing) play(0);
            else run.current.from = 0;
          }}
        >
          ⏮
        </button>
        <span ref={time} className={css.time}>
          0:00.0
        </span>
        <p role="status" className={`${css.status} ${status === 'unsaved' ? css.wrong : ''}`}>
          {status === 'saving' ? 'Saving…' : status === 'unsaved' ? `Not saved. ${problem}` : arrived.size ? 'The mix just changed in its file' : 'Saved to _sound/room.json'}
        </p>
      </header>

      <section className={css.arrangement} aria-label="Arrangement">
        <div className={css.ruler}>
          <div className={css.lane}>
            {Array.from({ length: Math.floor(TOTAL / 10) + 1 }, (_, i) => (
              <span key={i} style={{ left: `${((i * 10) / TOTAL) * 100}%` }}>
                {clock(i * 10).slice(0, 4)}
              </span>
            ))}
            <b style={{ left: `${(NEEDLE / TOTAL) * 100}%` }}>needle down</b>
            <b style={{ left: `${(LIFT / TOTAL) * 100}%` }}>needle up</b>
          </div>
          <div className={css.header} />
        </div>
        <div className={css.tracks}>
          <div className={css.lanes} onPointerDown={seek}>
            {TRACKS.map(({ id, colour }) => (
              <Paint key={id} className={`${css.clip} ${picked === id ? css.on : ''}`} paint={paintTrack(id, colour)} watch={[peaks[id], roomPlayed, mix, solo, muted]} />
            ))}
            <div ref={head} className={css.playhead} />
          </div>
          <div className={css.headers}>
            {TRACKS.map(({ id, name, colour }) => (
              <div key={id} className={`${css.header} ${picked === id ? css.on : ''} ${arrived.has(levelOf(id)) ? css.arrived : ''}`}>
                <button type="button" className={css.name} style={{ borderColor: colour }} aria-pressed={picked === id} onClick={() => setPicked(id)}>
                  {name}
                </button>
                <button type="button" className={css.solo} aria-pressed={solo.includes(id)} aria-label={`Solo ${name}`} onClick={() => setSolo(toggle(solo, id))}>
                  S
                </button>
                <button type="button" className={css.mute} aria-pressed={!muted.includes(id)} aria-label={`${name} on`} onClick={() => setMuted(toggle(muted, id))}>
                  {muted.includes(id) ? '○' : '●'}
                </button>
                <output>{shown(levelOf(id), mix[levelOf(id)])}</output>
                <i className={css.meter}>
                  <i ref={el => void (meters.current[id] = el)} />
                </i>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={css.detail} aria-label={`${track.name}: clip and devices`}>
        {picked === 'room' ? (
          <>
            <div className={css.clipView}>
              <div className={css.clipBar}>
                <strong>Hall recording</strong>
                <span>
                  {clock(used)} of {clock(HALL_SECONDS)} used, played round and round
                </span>
                <button type="button" disabled={!chosen} onClick={() => chosen && (sharedRoomMix.set('room.from', chosen[0]), sharedRoomMix.set('room.to', chosen[1]), setChosen(null))}>
                  Crop to selection
                </button>
                <button type="button" disabled={!chosen} onClick={() => chosen && (sharedRoomMix.cut([...cuts, chosen]), setChosen(null))}>
                  Cut selection out
                </button>
                <button
                  type="button"
                  disabled={!cuts.length && from === 0 && to === HALL_SECONDS}
                  onClick={() => {
                    sharedRoomMix.set('room.from', 0);
                    sharedRoomMix.set('room.to', HALL_SECONDS);
                    sharedRoomMix.cut([]);
                  }}
                >
                  Restore all
                </button>
              </div>
              <div
                ref={clip}
                className={`${css.sample} ${arrived.has('room.cuts') || arrived.has('room.from') || arrived.has('room.to') ? css.arrived : ''}`}
                onPointerDown={event => {
                  const start = secondsAt(event.clientX);
                  setChosen(null);
                  drag(event, at => Math.abs(at - start) > 0.2 && setChosen([Math.min(start, at), Math.max(start, at)]));
                }}
              >
                <Paint
                  className={css.sampleWave}
                  watch={[peaks.room]}
                  paint={(pen, wide, high) => {
                    pen.fillStyle = track.colour;
                    pen.fillRect(0, 0, wide, high);
                    pen.fillStyle = '#000000a6';
                    if (peaks.room) wave(pen, peaks.room, 0, wide, high, 2.7, px => ((px / wide) * HALL_SECONDS) / BIN);
                  }}
                />
                <div className={css.unused} style={{ left: 0, width: pct(from) }} />
                <div className={css.unused} style={{ left: pct(to), right: 0 }} />
                {cuts.map(([a, b]) => (
                  <button
                    key={a}
                    type="button"
                    className={css.cut}
                    style={{ left: pct(a), width: pct(b - a) }}
                    title="Put this piece back"
                    aria-label={`Cut from ${clock(a)} to ${clock(b)}. Put it back`}
                    onPointerDown={event => event.stopPropagation()}
                    onClick={() => sharedRoomMix.cut(cuts.filter(cut => cut[0] !== a))}
                  >
                    ×
                  </button>
                ))}
                {chosen && <div className={css.chosen} style={{ left: pct(chosen[0]), width: pct(chosen[1] - chosen[0]) }} />}
                <div className={css.flag} style={{ left: pct(from) }} onPointerDown={event => drag(event, at => sharedRoomMix.set('room.from', Math.min(at, to - 1)))} title="Start" />
                <div className={`${css.flag} ${css.end}`} style={{ left: pct(to) }} onPointerDown={event => drag(event, at => sharedRoomMix.set('room.to', Math.max(at, from + 1)))} title="End" />
                <div ref={clipHead} className={css.playhead} />
              </div>
              <p className={css.hint}>Drag the flags to set where the clip starts and ends. Drag across the waveform to select a stretch, then crop to it or cut it out. Click a cut to put it back.</p>
            </div>
            <div className={css.devices}>
              <div className={css.device}>
                <h2>Clip</h2>
                <Fader id="room.from" mix={mix} arrived={arrived} />
                <Fader id="room.to" mix={mix} arrived={arrived} />
              </div>
              {GROUPS.map(group => (
                <div key={group.id} className={css.device}>
                  <h2 title={group.about}>{group.name}</h2>
                  {KEYS.filter(key => PARAMS[key].group === group.id).map(key => (
                    <Fader key={key} id={key} mix={mix} arrived={arrived} />
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={css.devices}>
            <div className={css.device}>
              <h2>{track.name}</h2>
              <Fader id={levelOf(picked)} mix={mix} arrived={arrived} />
            </div>
            {GROUPS.filter(group => ['music', 'reverb', 'echo'].includes(group.id)).map(group => (
              <div key={group.id} className={css.device}>
                <h2 title={group.about}>{group.name}</h2>
                {KEYS.filter(key => PARAMS[key].group === group.id).map(key => (
                  <Fader key={key} id={key} mix={mix} arrived={arrived} />
                ))}
              </div>
            ))}
            <p className={css.hint}>
              The level is this part&rsquo;s own. Record in the room, Reverb and Echo are for the whole record, and the hall shares the last two. This is the first minute of the part, as the Listening Room plays it. There the dry parts also lean slightly toward the speakers as you turn your head, and lift a little in the chorus.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
