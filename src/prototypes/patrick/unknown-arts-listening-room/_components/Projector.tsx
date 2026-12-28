import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { CARDS, LOOP, RETURNS_AT, SECTION } from '../_data/poem';
import { LOOKS, PLACES, REEL } from '../_data/reel';
import { pictured, stage, still, type Stage } from '../_lib/gl';
import { PROJECTOR } from '../_lib/projectorShader';
import { Stems } from '../_lib/stems';
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const placeAt = (section: number) => PLACES.reduce((found, place, i) => (section >= place.section ? i : found), 0);

/** Keeps a film where the song says it should be. A film that has drifted is moved; one that is close is left to run. */
function keep(video: HTMLVideoElement, to: number, close: number) {
  if (video.readyState < 1 || video.seeking) return;
  if (Math.abs(video.currentTime - to) > close) video.currentTime = to;
}

export function Projector() {
  const [on, setOn] = useState(pictured);
  const [card, setCard] = useState(-1);
  const [place, setPlace] = useState(0);
  const [along, setAlong] = useState(0);
  const main = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reel = useRef<HTMLVideoElement>(null);
  const looks = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  // Where you've taken the reel, in seconds away from where the song alone would have it.
  const moved = useRef({ offset: 0, roll: 0, speed: 0, holding: false, lastAt: -100, far: 0 });
  const drag = useRef<{ x: number } | null>(null);

  const begin = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    setOn(true);
    void looks.current?.play().catch(() => {});
    void reel.current?.play().catch(() => {});
    void song.load().then(() => song.start());
  }, []);

  useEffect(() => () => stems.current?.dispose(), []);

  /** Moves the reel by a share of its whole length. Moving it is what the looks answer. */
  const run = useCallback((share: number) => {
    const m = moved.current;
    m.offset += share * LOOP;
    m.roll += share * 6;
    m.speed = Math.min(1, m.speed + Math.abs(share) * 14);
    m.far += Math.abs(share);
    m.lastAt = performance.now() / 1000;
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const film: Stage | null = el && stage(el, PROJECTOR);
    if (!el || !film) return;
    const calm = still();
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let lamp = pictured() ? 1 : 0;
    if (lamp) void reel.current?.play().catch(() => {});
    let back = 0;
    let shownCard = -1;
    let shownPlace = 0;
    let shownAlong = 0;
    let sectionWas = 0;
    let box = '';
    const slow = { perc: 0, bass: 0, strings: 0, reverb: 0 };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = stems.current;
      const m = moved.current;
      film.fit(Math.min(window.devicePixelRatio || 1, 2));

      // The film is 4:3, as large as fits with room under it for the places.
      const w = el.clientWidth;
      const h = el.clientHeight;
      const fw = Math.min(w * 0.9, h * 0.72 * (4 / 3));
      const fh = fw * 0.75;
      const cy = h * 0.44;
      const key = `${Math.round(fw)}/${Math.round(fh)}/${Math.round(cy)}`;
      if (key !== box) {
        box = key;
        main.current?.style.setProperty('--fw', `${fw}px`);
        main.current?.style.setProperty('--fh', `${fh}px`);
        main.current?.style.setProperty('--fy', `${cy}px`);
      }
      const scale = el.width / Math.max(1, w);

      if (song) lamp = Math.min(1, lamp + dt / 2.2);
      const playing = !!song?.playing;
      const at = playing ? wrap(song!.time(), LOOP) : 0;
      const where = wrap(at + m.offset, LOOP);
      const section = Math.floor(at / SECTION);
      const since = now / 1000 - m.lastAt;

      if (playing) {
        const level = song!.levels();
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.bass += (level.bass - slow.bass) * 0.06;
        slow.strings += (level.strings - slow.strings) * 0.03;
        slow.reverb += (level.reverb - slow.reverb) * 0.05;
        // A new minute starts clean: how far you ran is forgotten.
        if (section < sectionWas) m.far = 0;
        sectionWas = section;

        const r = reel.current;
        const l = looks.current;
        if (r) keep(r, (where / LOOP) * REEL.seconds, m.holding || since < 0.3 ? 0.04 : 0.3);
        if (l) keep(l, (wrap(at, LOOP / 2) / (LOOP / 2)) * LOOKS.seconds, 0.3);
      }

      // Left alone, each shot gives way to a look over its last two bars, and the next shot starts fresh.
      // Run from it and it lets go, but less each time, and it comes back sooner.
      const within = (at % SECTION) / SECTION;
      const drift = 0.12 + 0.78 * Math.max(0, (within - 0.5) / 0.5) ** 1.5;
      const floor = Math.min(0.6, m.far * 0.14);
      const patience = Math.max(1.2, 4.5 - m.far * 0.8);
      const afterRunning = since < 60 ? Math.min(1, Math.max(0, (since - 0.5) / patience)) : 0;
      let want = Math.max(drift, floor, since < 60 ? floor + (1 - floor) * afterRunning : 0);
      if (m.holding || since < 0.4) want = floor;
      if (at >= RETURNS_AT) want = Math.max(want, Math.min(1, (at - RETURNS_AT) / 3));
      if (!playing) want = 0;
      back += (want + 0.1 * slow.reverb - back) * (1 - Math.exp(-dt * (want < back ? 6 : 1.6)));

      // The reverb is what's left of someone in a room. It comes up as the looks do.
      if (playing) {
        song!.mix('reverb', 0.7 + 0.8 * back);
        song!.mix('delay', 0.6 + 0.4 * back);
        for (const part of ['piano', 'guitar', 'percussion', 'bass', 'strings'] as const) song!.mix(part, 1 - 0.22 * back);
        song!.tone({ hiss: 0.1 * m.speed }, 0.05);
      }
      m.speed *= Math.exp(-dt * 5);
      // The rolled picture settles back into the gate.
      m.roll -= Math.round(m.roll);
      if (!m.holding) m.roll *= Math.exp(-dt * 7);

      if (reel.current && reel.current.readyState >= 2) film.picture('uReel', 0, reel.current);
      if (looks.current && looks.current.readyState >= 2) film.picture('uLook', 1, looks.current);
      film.set('uRes', el.width, el.height);
      film.set('uFrame', fw * scale, fh * scale);
      film.set('uCentre', (h - cy) * scale);
      film.set('uTime', clock);
      film.set('uBack', back);
      film.set('uOn', lamp);
      film.set('uRoll', calm ? 0 : m.roll);
      film.set('uStill', calm ? 1 : 0);
      film.set('uPerc', slow.perc);
      film.set('uBass', slow.bass);
      film.set('uStrings', slow.strings);
      film.draw();

      const nowCard = playing ? CARDS.findIndex(c => at >= c.from && at < c.to) : -1;
      if (nowCard !== shownCard) setCard((shownCard = nowCard));
      const nowPlace = placeAt(Math.floor(where / SECTION));
      if (nowPlace !== shownPlace) setPlace((shownPlace = nowPlace));
      if (Math.abs(where / LOOP - shownAlong) > 0.004) setAlong((shownAlong = where / LOOP));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      film.dispose();
    };
  }, []);

  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!on) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX };
    moved.current.holding = true;
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d) return;
    run(-(event.clientX - d.x) / Math.max(320, event.currentTarget.clientWidth) / 1.6);
    d.x = event.clientX;
  };
  const up = () => {
    drag.current = null;
    moved.current.holding = false;
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if (!on || (event.target as HTMLElement).tagName === 'INPUT') return;
    if (event.key === 'ArrowLeft') run(-0.02);
    else if (event.key === 'ArrowRight') run(0.02);
    else return;
    event.preventDefault();
  };
  const goTo = (share: number) => run(share - along + (share - along > 0.5 ? -1 : share - along < -0.5 ? 1 : 0));

  const words = CARDS[card];
  const here = PLACES[place]!;
  return (
    <main ref={main} className={css.scene} tabIndex={-1} onKeyDown={keys}>
      <canvas
        ref={canvas}
        className={`${css.canvas} ${on ? css.look : ''}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="img"
        aria-label={`Old home movies, projected. ${here.name}, ${here.year}. Again and again they give way to someone looking back at the camera.`}
      />
      <video ref={reel} crossOrigin="anonymous" src={REEL.src} muted loop playsInline preload="auto" hidden />
      <video ref={looks} crossOrigin="anonymous" src={LOOKS.src} muted loop playsInline preload="auto" hidden />
      <p className={`${css.card} ${words ? css.shown : ''}`} aria-live="polite">
        {(words ?? CARDS[Math.max(0, card)])?.lines.map(line => <span key={line}>{line}</span>)}
      </p>
      {on ? (
        <div className={css.foot}>
          <div className={css.places}>
            <input
              className={css.dial}
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={along}
              aria-label="Where in the reel"
              aria-valuetext={`${here.name}, ${here.year}`}
              onChange={event => goTo(Number(event.target.value))}
              onPointerDown={() => (moved.current.holding = true)}
              onPointerUp={() => (moved.current.holding = false)}
            />
            <div className={css.marks}>
              {PLACES.map((p, i) => (
                <button key={p.name} type="button" className={css.year} aria-pressed={place === i} onClick={() => goTo((p.section + 0.02) / 6)}>
                  {p.name}, {p.year}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={css.centre}>
          <button type="button" className={css.button} onClick={begin}>
            Start the film
          </button>
        </div>
      )}
    </main>
  );
}
