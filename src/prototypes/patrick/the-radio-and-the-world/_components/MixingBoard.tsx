// The desk where the room's sound is tuned. It plays the same recording through the same reverb and echo as the Gallery,
// from the same mix (_lib/sharedRoomMix.ts): what is moved here is saved to the mix's file as it moves, and what is
// changed in the file shows up here, lit for a moment, while it plays.
import { useEffect, useRef, useState } from 'react';
import hall from '../hosted-media/found/gallery-murmur.m4a';
import { Murmur } from '../_lib/murmur';
import { GROUPS, KEYS, PARAMS, type Param } from '../_lib/roomMix';
import { sharedRoomMix, useRoomMix } from '../_lib/sharedRoomMix';
import { Stems } from '../_lib/stems';
import css from './mixing.module.css';

const DRY = ['piano', 'guitar', 'percussion', 'bass', 'strings'] as const;
const shown = (key: Param, value: number) => {
  const { unit, step } = PARAMS[key];
  const text = step < 1 ? value.toFixed(1) : String(Math.round(value));
  return `${unit === 'dB' && value > 0 ? '+' : ''}${text} ${unit}`;
};

export function MixingBoard() {
  const { mix, status, problem, arrived } = useRoomMix();
  const [room, setRoom] = useState(false);
  const [record, setRecord] = useState(false);
  const murmur = useRef<Murmur | null>(null);
  const stems = useRef<Stems | null>(null);
  const needle = useRef<HTMLElement>(null);

  // Whatever is playing follows the mix, whoever changed it.
  useEffect(() => {
    murmur.current?.shape(mix);
    const song = stems.current;
    if (!song?.playing) return;
    for (const part of DRY) song.mix(part, mix['record.dry'] / 100);
    song.mix('reverb', mix['record.reverb'] / 100);
    song.mix('delay', mix['record.echo'] / 100);
  }, [mix]);

  // In case the file changed while this window was out of sight.
  useEffect(() => {
    window.addEventListener('focus', sharedRoomMix.sync);
    return () => window.removeEventListener('focus', sharedRoomMix.sync);
  }, []);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const level = murmur.current?.meter() ?? -90;
      if (needle.current) needle.current.style.width = `${Math.min(100, Math.max(0, ((level + 60) / 60) * 100))}%`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      murmur.current?.dispose();
      stems.current?.dispose();
    };
  }, []);

  const playRoom = () => {
    const sound = (murmur.current ??= new Murmur(hall, sharedRoomMix.now().mix));
    if (room) sound.hush();
    else sound.present(!record);
    setRoom(!room);
  };
  const playRecord = () => {
    if (record) {
      stems.current?.dispose();
      stems.current = null;
      if (room) murmur.current?.present(true);
      setRecord(false);
      return;
    }
    const song = (stems.current = new Stems());
    const now = sharedRoomMix.now().mix;
    if (room) murmur.current?.present(false);
    setRecord(true);
    void song.load().then(() => {
      if (stems.current !== song) return;
      song.start();
      for (const part of DRY) song.mix(part, now['record.dry'] / 100, 0, 0);
      song.mix('reverb', now['record.reverb'] / 100, 0, 0);
      song.mix('delay', now['record.echo'] / 100, 0, 0);
    });
  };

  return (
    <main className={css.desk}>
      <header className={css.head}>
        <div>
          <h1>Sound board</h1>
          <p>The Listening Room&rsquo;s sound. One mix, shared: the Gallery plays with these settings.</p>
        </div>
        <p role="status" className={`${css.status} ${status === 'unsaved' ? css.wrong : ''}`}>
          {status === 'saving' ? 'Saving…' : status === 'unsaved' ? `Not saved. ${problem}` : arrived.size ? 'The mix just changed in its file' : 'Saved'}
        </p>
      </header>

      <section className={css.transport} aria-label="Listen">
        <button type="button" className={css.key} aria-pressed={room} onClick={playRoom}>
          <i />
          room
        </button>
        <button type="button" className={`${css.key} ${css.go}`} aria-pressed={record} onClick={playRecord}>
          <i />
          record
        </button>
        <p>
          Press <b>room</b> to hear the hall. Press <b>record</b> to put the record on over it and hear the handover; press it again to lift the needle.
        </p>
        <div className={css.meter} aria-hidden="true">
          <i ref={needle} />
        </div>
      </section>

      <div className={css.strips}>
        {GROUPS.map(group => (
          <section key={group.id} className={css.strip} aria-labelledby={`strip-${group.id}`}>
            <h2 id={`strip-${group.id}`}>{group.name}</h2>
            <p>{group.about}</p>
            {KEYS.filter(key => PARAMS[key].group === group.id).map(key => {
              const { label, min, max, step, plain } = PARAMS[key];
              return (
                <label key={key} className={`${css.fader} ${arrived.has(key) ? css.arrived : ''}`}>
                  <span>
                    {label}
                    <output>{shown(key, mix[key])}</output>
                  </span>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={mix[key]}
                    aria-valuetext={shown(key, mix[key])}
                    title={`Double-click to put back at ${shown(key, plain)}`}
                    onChange={event => sharedRoomMix.set(key, Number(event.currentTarget.value))}
                    onDoubleClick={() => sharedRoomMix.set(key, plain)}
                  />
                </label>
              );
            })}
          </section>
        ))}
      </div>
      <footer className={css.foot}>
        The mix is the file <code>_sound/room.json</code>. A fader moved here is written to it; a number changed in it moves the fader here, lit amber for a few seconds. Double-click a fader to put it back where it started.
      </footer>
    </main>
  );
}
