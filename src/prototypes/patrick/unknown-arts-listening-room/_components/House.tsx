import { useCallback, useEffect, useRef, useState } from 'react';
import first from '../hosted-media/rooms/1958.jpg';
import second from '../hosted-media/rooms/1974.jpg';
import third from '../hosted-media/rooms/1996.jpg';
import { pictured, stage, still, type Stage } from '../_lib/gl';
import { HOUSE } from '../_lib/houseShader';
import { Stems } from '../_lib/stems';
import css from './proofs.module.css';

const YEARS = ['1958', '1974', '1996'];
const ROOMS = [first, second, third];

/** What a year sounds like. Done in code here: an old set is narrow, in mono and crackles; a newer one is open. */
function sound(year: number) {
  const old = Math.max(0, 1 - year);
  const between = 4 * (year % 1) * (1 - (year % 1));
  const top = year < 1 ? 3400 * (7500 / 3400) ** year : 7500 * (20000 / 7500) ** (year - 1);
  return { low: 20 + 280 * old, high: top, hiss: 0.05 * old + 0.14 * between, width: Math.min(1, year) };
}

export function House() {
  const [on, setOn] = useState(pictured);
  const [year, setYear] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stems = useRef<Stems | null>(null);
  const yearNow = useRef(0);

  const begin = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    setOn(true);
    void song.load().then(() => song.start());
  }, []);

  useEffect(() => () => stems.current?.dispose(), []);
  useEffect(() => {
    yearNow.current = year;
  }, [year]);

  useEffect(() => {
    const el = canvas.current;
    const room: Stage | null = el && stage(el, HOUSE);
    if (!el || !room) return;
    const calm = still();
    ROOMS.forEach((src, i) => {
      const image = new Image();
      image.onload = () => room.picture(['uA', 'uB', 'uC'][i]!, i, image);
      image.src = src;
    });
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    const lamps = pictured() ? 1 : 0;
    let lit = lamps;
    let shown = 0;
    // Each part lights its own corner as it plays, and leaves a little light behind once it has been heard.
    const glow = { piano: 0, guitar: 0, percussion: 0, bass: 0, strings: 0 };
    const seen = { piano: 2 * lamps, guitar: 2 * lamps, percussion: 2 * lamps, bass: 2 * lamps, strings: lamps };
    const parts = Object.keys(glow) as (keyof typeof glow)[];

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = stems.current;
      room.fit(Math.min(window.devicePixelRatio || 1, 2));
      if (song) lit = Math.min(1, lit + dt / 1.5);
      shown += (yearNow.current - shown) * (1 - Math.exp(-dt * 2.2));

      if (song?.playing) {
        const level = song.levels();
        for (const part of parts) {
          glow[part] = Math.max(glow[part] * Math.exp(-dt * 0.9), level[part]);
          seen[part] = Math.min(1, seen[part] + level[part] * dt * 0.22);
        }
        const heard = sound(shown);
        song.tone(heard, 0.08);
        song.mix('piano', 0.9, -0.6 * heard.width);
        song.mix('guitar', 0.9, 0.5 * heard.width);
        song.mix('percussion', 0.9, 0.1 * heard.width);
        song.mix('strings', 0.9, -0.2 * heard.width);
        song.mix('reverb', 0.4 + 0.5 * heard.width);
        song.mix('delay', 0.3 + 0.5 * heard.width);
      }
      const of = (part: keyof typeof glow) => 0.22 * seen[part] + 0.6 * glow[part];

      room.set('uRes', el.width, el.height);
      room.set('uTime', clock);
      room.set('uYear', Math.max(0, Math.min(2, shown)));
      room.set('uOn', 0.25 + 0.75 * lit);
      room.set('uPush', calm ? 0 : Math.min(1, (song?.time() ?? 0) / 60));
      room.set('uPiano', of('piano'));
      room.set('uLamp', of('guitar'));
      room.set('uWindow', of('percussion'));
      room.set('uRain', calm ? 0 : 1);
      room.set('uFloor', of('bass'));
      // The strings lift the whole room a little, never to daylight: it stays a room at night.
      room.set('uRoom', 0.1 * seen.strings + 0.14 * glow.strings);
      room.draw();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      room.dispose();
    };
  }, []);

  const settle = () => setYear(y => Math.round(y));
  const nearest = Math.round(year);

  return (
    <main className={css.scene}>
      <canvas ref={canvas} className={css.canvas} role="img" aria-label={`A painted living room at night in ${YEARS[nearest]}, lit by the song.`} />
      {on ? (
        <div className={css.foot}>
          <div className={css.years}>
            <input
              className={css.dial}
              type="range"
              min={0}
              max={2}
              step={0.01}
              value={year}
              aria-label="Year"
              aria-valuetext={YEARS[nearest]}
              onChange={event => setYear(Number(event.target.value))}
              onPointerUp={settle}
              onKeyUp={settle}
              onBlur={settle}
            />
            <div className={css.marks}>
              {YEARS.map((label, i) => (
                <button key={label} type="button" className={css.year} aria-pressed={nearest === i} onClick={() => setYear(i)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className={css.note}>The years’ sound is made in code for now. Lyria’s versions of the song would take its place.</p>
        </div>
      ) : (
        <div className={css.centre}>
          <button type="button" className={css.button} onClick={begin}>
            Turn the radio on
          </button>
        </div>
      )}
    </main>
  );
}
