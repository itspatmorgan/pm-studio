import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, HOLDS_AT, LINES, LOOP, SECTION } from '../_data/flood';
import { FLOOD } from '../_lib/floodShader';
import { pictured, stage, still, type Stage } from '../_lib/gl';
import { Stems } from '../_lib/stems';
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
/** How much of the screen's height the frame takes at the start of each verse section, and where it ends up. */
const SIZES = [0.3, 0.36, 0.44, 0.52, 0.6];

export function Flood() {
  const [on, setOn] = useState(pictured);
  const [line, setLine] = useState(0);
  const [said, setSaid] = useState(false);
  const [flooded, setFlooded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  // Where the person has put the light, in screen heights from the middle (y up), and whether they are pressing.
  const hand = useRef({ x: 0, y: 0.05, movedAt: -100, down: false });

  const begin = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    setOn(true);
    const film = video.current;
    if (film) {
      film.playbackRate = FILM.seconds / LOOP;
      void film.play().catch(() => {});
    }
    void song.load().then(() => song.start());
  }, []);

  useEffect(() => () => stems.current?.dispose(), []);

  useEffect(() => {
    const el = canvas.current;
    const wall: Stage | null = el && stage(el, FLOOD);
    if (!el || !wall) return;
    const calm = still();
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    // Its picture is the chorus, with the film over the whole wall.
    const shown = pictured();
    let lamp = shown ? 1 : 0;
    if (shown && video.current) {
      video.current.currentTime = ((FLOODS_AT + 4) / LOOP) * FILM.seconds;
    }
    let surge = 0;
    let hit = 0;
    let barWas = -1;
    let shownLine = -1;
    let shownFlood = false;
    const light = { x: 0, y: 0.05 };
    const slow = { perc: 0, bass: 0 };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = stems.current;
      const h = hand.current;
      wall.fit(Math.min(window.devicePixelRatio || 1, 2));
      const wide = el.width / Math.max(1, el.height);

      const playing = !!song?.playing;
      const at = playing ? wrap(song!.time(), LOOP) : shown ? FLOODS_AT + 4 : 0;
      if (song) lamp = Math.min(1, lamp + dt / 1.5);
      const section = Math.floor(at / SECTION);
      const within = (at % SECTION) / SECTION;

      if (playing) {
        const level = song!.levels();
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.bass += (level.bass - slow.bass) * 0.06;
        const film = video.current;
        const to = (at / LOOP) * FILM.seconds;
        if (film && film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - to) > 0.25) film.currentTime = to;
      }

      // The verse: the frame grows a little with each part that joins. Then the look holds. Then it opens on the downbeat.
      const size = SIZES[Math.min(section, 3)]! + (SIZES[Math.min(section, 3) + 1]! - SIZES[Math.min(section, 3)]!) * within;
      const open = ease((at - FLOODS_AT) / 0.45) * (1 - ease((at - (LOOP - 1.2)) / 1.2));
      const holding = ease((at - HOLDS_AT) / 2.5) * (at < FLOODS_AT ? 1 : 0);
      const flood = Math.max(open, 0);

      // Left alone, the light wanders on its own, slowly, so there is always something to find.
      const idle = now / 1000 - h.movedAt > 4;
      const wantX = idle ? Math.sin(clock * 0.31) * Math.min(0.3, wide * 0.3) : h.x;
      const wantY = idle ? 0.05 + Math.sin(clock * 0.23 + 1) * 0.14 : h.y;
      // Before the chorus the light stops following and stays on her.
      const tx = wantX * (1 - holding);
      const ty = wantY * (1 - holding) + 0.05 * holding;
      const follow = 1 - Math.exp(-dt * (calm ? 30 : 9));
      light.x += (tx - light.x) * follow;
      light.y += (ty - light.y) * follow;

      surge += ((h.down && flood > 0.5 ? 1 : 0) - surge) * (1 - Math.exp(-dt * (h.down ? 5 : 2)));
      // Every bar of the chorus lands with a flash, as the film cuts.
      const bar = Math.floor(at / (SECTION / 4));
      if (bar !== barWas) {
        if (at >= FLOODS_AT && barWas >= 0 && !calm) hit = bar === 16 ? 1 : 0.35;
        barWas = bar;
      }
      hit *= Math.exp(-dt * 7);

      if (playing) {
        // What the light finds, you also hear a little more clearly. In the chorus nothing is held back.
        const near = Math.exp(-(light.x * light.x + (light.y - 0.05) * (light.y - 0.05)) / 0.05);
        song!.tone({ high: flood > 0.5 ? 20000 : 3200 + 9000 * near + 8000 * holding }, 0.3);
        song!.mix('reverb', 0.9 + 0.5 * surge + 0.3 * (1 - flood));
      }

      if (video.current && video.current.readyState >= 2) wall.picture('uFilm', 0, video.current);
      wall.set('uRes', el.width, el.height);
      wall.set('uLight', light.x, light.y);
      wall.set('uTime', clock);
      wall.set('uSize', size);
      wall.set('uOpen', open);
      wall.set('uFlood', flood);
      wall.set('uReach', 0.17 + 0.5 * holding);
      wall.set('uSoft', at < HOLDS_AT ? 0.0015 : 0.012 * (1 - ease((at - HOLDS_AT) / 7)));
      wall.set('uOn', lamp * (playing || shown ? 1 : 0));
      wall.set('uSurge', surge);
      wall.set('uHit', hit);
      wall.set('uStill', calm ? 1 : 0);
      wall.set('uPerc', slow.perc);
      wall.set('uBass', slow.bass);
      wall.draw();

      const nowLine = playing ? LINES.findIndex(l => at >= l.from && at < l.to) : -1;
      if (nowLine !== shownLine) {
        shownLine = nowLine;
        // The last line stays in place while it fades.
        if (nowLine >= 0) setLine(nowLine);
        setSaid(nowLine >= 0);
      }
      if (flood > 0.5 !== shownFlood) setFlooded((shownFlood = flood > 0.5));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      wall.dispose();
    };
  }, []);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const h = hand.current;
    h.x = (event.clientX - box.left - box.width / 2) / box.height;
    h.y = -(event.clientY - box.top - box.height / 2) / box.height;
    h.movedAt = performance.now() / 1000;
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const h = hand.current;
    const step = 0.05;
    if (event.key === 'ArrowLeft') h.x -= step;
    else if (event.key === 'ArrowRight') h.x += step;
    else if (event.key === 'ArrowUp') h.y += step;
    else if (event.key === 'ArrowDown') h.y -= step;
    else if (event.key === ' ' && on) h.down = true;
    else return;
    h.movedAt = performance.now() / 1000;
    event.preventDefault();
  };

  const words = LINES[line];
  return (
    <main className={css.scene} tabIndex={-1} onKeyDown={keys} onKeyUp={event => event.key === ' ' && (hand.current.down = false)}>
      <canvas
        ref={canvas}
        className={`${css.canvas} ${on ? css.search : ''}`}
        onPointerMove={point}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          point(event);
          hand.current.down = true;
        }}
        onPointerUp={() => (hand.current.down = false)}
        onPointerCancel={() => (hand.current.down = false)}
        role="img"
        aria-label={
          flooded
            ? 'The film fills the whole wall: a man and a woman walking a country road, laughing.'
            : 'A small frame of old film on a dark wall, seen only where your light falls: a street, a car, a woman laughing.'
        }
      />
      <video ref={video} crossOrigin="anonymous" src={FILM.src} muted loop playsInline preload="auto" hidden />
      <p className={css.line} style={{ opacity: said ? 1 : 0 }} aria-live="polite">
        {words?.lines.map(text => <span key={text}>{text}</span>)}
      </p>
      {!on && (
        <div className={css.centre}>
          <button type="button" className={css.button} onClick={begin}>
            Put the record on
          </button>
        </div>
      )}
    </main>
  );
}
