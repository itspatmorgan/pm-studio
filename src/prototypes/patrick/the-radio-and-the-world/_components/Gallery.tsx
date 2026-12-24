import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, HOLDS_AT, LINES, LOOP, SECTION } from '../_data/flood';
import night from '../hosted-media/gallery/dark.jpg';
import room from '../hosted-media/gallery/lit.jpg';
import { GALLERY } from '../_lib/galleryShader';
import { stage, still, type Stage } from '../_lib/gl';
import { Stems } from '../_lib/stems';
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
/** How tall the film is on the wall, as a share of the photograph's height, at the start of each section. */
const SIZES = [0.3, 0.36, 0.42, 0.5, 0.58];

function load(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

/** A gallery wall: a record player, a shelf of records, and this record's film projected beside them. */
export function Gallery() {
  const [on, setOn] = useState(false);
  const [line, setLine] = useState(0);
  const [said, setSaid] = useState(false);
  const [flooded, setFlooded] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  // Where the person's light is on the photograph (0 to 1 across and down), and whether they are pressing.
  const hand = useRef({ x: 0.3, y: 0.5, movedAt: -100, down: false });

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
    const wall: Stage | null = el && stage(el, GALLERY);
    if (!el || !wall) return;
    const calm = still();
    const photos = [load(room), load(night)];
    const placed = [false, false];
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let day = 1;
    let beam = 0;
    let surge = 0;
    let hit = 0;
    let barWas = -1;
    let shownLine = -1;
    let shownFlood = false;
    const light = { x: 0.3, y: 0.5 };
    const lean = { x: 0, y: 0 };
    const slow = { perc: 0, bass: 0 };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = stems.current;
      const h = hand.current;
      wall.fit(Math.min(window.devicePixelRatio || 1, 2));
      photos.forEach((photo, i) => {
        if (placed[i] || !photo.complete || !photo.naturalWidth) return;
        wall.picture(i ? 'uNight' : 'uRoom', i + 1, photo);
        placed[i] = true;
      });

      const playing = !!song?.playing;
      const at = playing ? wrap(song!.time(), LOOP) : 0;
      // Putting the record on turns the gallery's lights down, and then the projector comes up.
      day += ((song ? 0 : 1) - day) * (1 - Math.exp(-dt * 0.9));
      beam += ((playing ? 1 : 0) - beam) * (1 - Math.exp(-dt * 1.2));
      const section = Math.min(3, Math.floor(at / SECTION));
      const within = at < FLOODS_AT ? (at % SECTION) / SECTION : 1;

      if (playing) {
        const level = song!.levels();
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.bass += (level.bass - slow.bass) * 0.06;
        const film = video.current;
        const to = (at / LOOP) * FILM.seconds;
        if (film && film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - to) > 0.25) film.currentTime = to;
      }

      const size = SIZES[section]! + (SIZES[section + 1]! - SIZES[section]!) * within;
      // On the chorus's downbeat the film takes the whole wall, player and records and all. It lets go as the minute ends.
      const open = calm ? (at >= FLOODS_AT && at < LOOP - 1 ? 1 : 0) : ease((at - FLOODS_AT) / 0.6) * (1 - ease((at - (LOOP - 1.5)) / 1.5));

      const idle = now / 1000 - h.movedAt > 5;
      const tx = idle ? 0.3 + Math.sin(clock * 0.21) * 0.14 : h.x;
      const ty = idle ? 0.62 + Math.sin(clock * 0.17 + 1) * 0.16 : h.y;
      const follow = 1 - Math.exp(-dt * (calm ? 30 : 7));
      light.x += (tx - light.x) * follow;
      light.y += (ty - light.y) * follow;
      // The room leans a little the way you look, so the wall has depth.
      lean.x += ((calm || idle ? 0 : (h.x - 0.5) * 0.012) - lean.x) * (1 - Math.exp(-dt * 3));
      lean.y += ((calm || idle ? 0 : (h.y - 0.5) * 0.008) - lean.y) * (1 - Math.exp(-dt * 3));

      surge += ((h.down && open > 0.5 ? 1 : 0) - surge) * (1 - Math.exp(-dt * (h.down ? 5 : 2)));
      const bar = Math.floor(at / (SECTION / 4));
      if (bar !== barWas) {
        if (at >= FLOODS_AT && barWas >= 0 && !calm) hit = bar === 16 ? 1 : 0.25;
        barWas = bar;
      }
      hit *= Math.exp(-dt * 7);

      if (playing) {
        // In the verse it sounds like a record in a quiet room; in the chorus the room is gone.
        song!.tone({ high: open > 0.5 ? 20000 : 5200 + 9000 * ease((at - HOLDS_AT) / 8) }, 0.3);
        song!.mix('reverb', 1.1 - 0.2 * open + 0.5 * surge);
      }

      if (video.current && video.current.readyState >= 2) wall.picture('uFilm', 0, video.current);
      wall.set('uRes', el.width, el.height);
      wall.set('uLight', light.x, light.y);
      wall.set('uShift', lean.x, lean.y);
      wall.set('uTime', clock);
      wall.set('uDay', day);
      wall.set('uSize', size);
      wall.set('uOpen', open);
      wall.set('uThrow', beam);
      wall.set('uReach', 0.2);
      wall.set('uSoft', at >= HOLDS_AT && at < FLOODS_AT ? 0.01 * (1 - ease((at - HOLDS_AT) / 6)) : 0);
      wall.set('uSurge', surge);
      wall.set('uHit', hit);
      wall.set('uStill', calm ? 1 : 0);
      wall.set('uPerc', slow.perc);
      wall.set('uBass', slow.bass);
      if (placed[0] && placed[1]) wall.draw();

      const nowLine = playing ? LINES.findIndex(l => at >= l.from && at < l.to) : -1;
      if (nowLine !== shownLine) {
        shownLine = nowLine;
        if (nowLine >= 0) setLine(nowLine);
        setSaid(nowLine >= 0);
      }
      if (open > 0.5 !== shownFlood) setFlooded((shownFlood = open > 0.5));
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
    const across = Math.min(1, box.width / box.height / (16 / 9));
    const down = Math.min(1, 16 / 9 / (box.width / box.height));
    const focus = 0.4 + 0.1 * ease((across - 0.3) / 0.7);
    const h = hand.current;
    h.x = focus + ((event.clientX - box.left) / box.width - 0.5) * across;
    h.y = 0.5 + ((event.clientY - box.top) / box.height - 0.5) * down;
    h.movedAt = performance.now() / 1000;
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const h = hand.current;
    if (event.key === 'ArrowLeft') h.x -= 0.04;
    else if (event.key === 'ArrowRight') h.x += 0.04;
    else if (event.key === 'ArrowUp') h.y -= 0.04;
    else if (event.key === 'ArrowDown') h.y += 0.04;
    else if (event.key === ' ' && on) h.down = true;
    else return;
    h.movedAt = performance.now() / 1000;
    event.preventDefault();
  };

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
            ? 'The film covers the whole gallery wall, over the record player and the records: a man and a woman walking a country road.'
            : 'A white gallery wall with a wall-mounted record player and a shelf of records. An old film is projected small on the bare wall beside them.'
        }
      />
      <video ref={video} src={FILM.src} muted loop playsInline preload="auto" hidden />
      <p className={css.line} style={{ opacity: said ? 1 : 0 }} aria-live="polite">
        {LINES[line]?.lines.map(text => <span key={text}>{text}</span>)}
      </p>
      <p className={css.plaque} style={{ opacity: on ? 0 : 1, pointerEvents: on ? 'none' : undefined }}>
        <b>Ocean of Memories</b>
        <span>Patrick Morgan · record, film, light</span>
        <button type="button" onClick={begin} tabIndex={on ? -1 : 0}>
          Put the record on
        </button>
      </p>
    </main>
  );
}
