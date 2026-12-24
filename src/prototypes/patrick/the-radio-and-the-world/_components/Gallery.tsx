import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, LINES, LOOP } from '../_data/flood';
import { LYRICS } from '../_data/lyrics';
import cover from '../hosted-media/board/close.jpg';
import night from '../hosted-media/gallery/dark.jpg';
import room from '../hosted-media/gallery/lit.jpg';
import { GALLERY } from '../_lib/galleryShader';
import { stage, still, type Stage } from '../_lib/gl';
import { Stems } from '../_lib/stems';
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ease = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const DRY = ['piano', 'guitar', 'percussion', 'bass', 'strings'] as const;
/** The room, in metres, as the shader has it. */
const ROOM = { wide: 7.07, high: 3.6, far: 5, eye: 1.5, floor: 0.902 };
/** Which way the speakers and the screen are from where you stand, in radians to the right. */
const SPEAKERS = Math.atan2(-1.45, ROOM.far);
type Thing = 'player' | 'records' | null;
/** The frames the camera knows: which way it faces, and how tight. `fit` is the zoom that shows the wall from edge to edge. */
const VIEWS = {
  wall: { name: 'The wall', yaw: 0, pitch: 0, tight: 1 },
  player: { name: 'The player', yaw: -0.27, pitch: -0.07, tight: 0.52 },
  film: { name: 'The film', yaw: 0.345, pitch: 0.075, tight: 0.56 },
} as const;
type View = keyof typeof VIEWS;
const fit = (wide: number) => clamp((1.414 / wide) * 0.985, 0.6, 0.9);

function load(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

/** What is on the wall where a point of the canvas looks: the same sums as the shader's camera. */
function thingAt(box: DOMRect, x: number, y: number, yaw: number, pitch: number, zoom: number): Thing {
  let dx = ((x - box.left - box.width / 2) / box.height) * zoom;
  let dy = (-(y - box.top - box.height / 2) / box.height) * zoom;
  let dz = 1;
  [dy, dz] = [dy * Math.cos(pitch) + dz * Math.sin(pitch), -dy * Math.sin(pitch) + dz * Math.cos(pitch)];
  [dx, dz] = [dx * Math.cos(yaw) + dz * Math.sin(yaw), -dx * Math.sin(yaw) + dz * Math.cos(yaw)];
  if (dz <= 0) return null;
  const u = ((dx / dz) * ROOM.far) / ROOM.wide + 0.5;
  const v = ROOM.floor * (1 - (ROOM.eye + (dy / dz) * ROOM.far) / ROOM.high);
  if (u > 0.2 && u < 0.41 && v > 0.33 && v < 0.56) return 'player';
  if (u > 0.09 && u < 0.5 && v > 0.71 && v < 0.9) return 'records';
  return null;
}

/** A gallery you stand in: a record player and its records on the wall, and a projector behind you. */
export function Gallery() {
  const [on, setOn] = useState(false);
  const [reading, setReading] = useState(false);
  const [over, setOver] = useState<Thing>(null);
  const [said, setSaid] = useState('');
  const [view, setView] = useState<View>('wall');
  const [shelf, setShelf] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  // Which way you are looking, in radians, and the drag that is turning your head.
  const look = useRef({ yaw: 0, pitch: 0, zoom: 0, view: 'wall' as View, wantYaw: 0, wantPitch: 0, wantTight: 1, drag: null as null | { x: number; y: number; far: number } });

  const play = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    setOn(true);
    const film = video.current;
    if (film) {
      film.currentTime = 0;
      film.playbackRate = FILM.seconds / LOOP;
      void film.play().catch(() => {});
    }
    void song.load().then(() => stems.current === song && song.start());
  }, []);
  const lift = useCallback(() => {
    stems.current?.dispose();
    stems.current = null;
    video.current?.pause();
    setOn(false);
  }, []);

  useEffect(() => () => stems.current?.dispose(), []);

  useEffect(() => {
    const el = canvas.current;
    const scene: Stage | null = el && stage(el, GALLERY);
    if (!el || !scene) return;
    const calm = still();
    const photos = [load(room), load(night)];
    const placed = [false, false];
    // The words are drawn here and handed to the projector, so they are part of the film on the wall.
    const words = document.createElement('canvas');
    words.width = 1024;
    words.height = 200;
    const pen = words.getContext('2d')!;
    const write = (lines: string[]) => {
      pen.fillStyle = '#000';
      pen.fillRect(0, 0, words.width, words.height);
      pen.fillStyle = '#fff';
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      const size = lines.length > 1 ? 54 : 58;
      pen.font = `italic ${size}px Newsreader, Georgia, serif`;
      lines.forEach((text, i) => pen.fillText(text, words.width / 2, words.height / 2 + (i - (lines.length - 1) / 2) * size * 1.25, words.width - 40));
      scene.picture('uWords', 3, words);
    };
    write([]);

    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let day = 1;
    let beam = 0;
    let turning = 0;
    let spin = 0;
    let liftUp = 0;
    let say = 0;
    let hit = 0;
    let barWas = -1;
    let shownLine = -1;
    const slow = { perc: 0, bass: 0 };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = stems.current;
      const l = look.current;
      scene.fit(Math.min(window.devicePixelRatio || 1, 1.5));
      photos.forEach((photo, i) => {
        if (placed[i] || !photo.complete || !photo.naturalWidth) return;
        scene.picture(i ? 'uNight' : 'uRoom', i + 1, photo);
        placed[i] = true;
      });

      const playing = !!song?.playing;
      const at = playing ? wrap(song!.time(), LOOP) : 0;
      // Putting the record on takes the gallery's lights down; then the projector comes up. Lifting the needle undoes both.
      day += ((song ? 0 : 1) - day) * (1 - Math.exp(-dt * (song ? 0.9 : 1.6)));
      beam += ((playing ? 1 : 0) - beam) * (1 - Math.exp(-dt * (playing ? 1.1 : 4)));
      turning += ((song ? 1 : 0) - turning) * (1 - Math.exp(-dt * 1.5));
      // Thirty-three and a third turns a minute.
      spin = (spin + dt * turning * ((2 * Math.PI * 100) / 3 / 60)) % (2 * Math.PI);

      if (playing) {
        const level = song!.levels();
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.bass += (level.bass - slow.bass) * 0.06;
        const film = video.current;
        const to = (at / LOOP) * FILM.seconds;
        if (film && film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - to) > 0.25) film.currentTime = to;
      }

      // The chorus lifts the lamp and the room with it; the frame on the wall stays where it is.
      const chorus = ease((at - FLOODS_AT) / 0.6) * (1 - ease((at - (LOOP - 1.5)) / 1.5));
      liftUp += (chorus - liftUp) * (1 - Math.exp(-dt * 6));
      const bar = Math.floor(at / (LOOP / 24));
      if (bar !== barWas) {
        if (playing && at >= FLOODS_AT && barWas >= 0 && !calm) hit = bar === 16 ? 1 : 0.3;
        barWas = bar;
      }
      hit *= Math.exp(-dt * 7);

      // Your head turns toward the screen when the film starts, and back when it stops. You can always look elsewhere.
      const frameIs = VIEWS[l.view];
      const widest = fit(el.width / Math.max(1, el.height));
      // The camera moves slowly between frames, and when left alone it breathes a little, as a held camera does.
      const turn = 1 - Math.exp(-dt * (calm ? 30 : l.drag ? 9 : 1.6));
      const sway = calm || l.drag ? 0 : 1;
      l.yaw += (frameIs.yaw + l.wantYaw + sway * Math.sin(clock * 0.13) * 0.006 - l.yaw) * turn;
      l.pitch += (frameIs.pitch + l.wantPitch + sway * Math.sin(clock * 0.1 + 2) * 0.004 - l.pitch) * turn;
      const zoom = widest * frameIs.tight * l.wantTight;
      l.zoom = l.zoom ? l.zoom + (zoom - l.zoom) * turn : zoom;

      if (playing) {
        // The music is in the room: it comes from the speakers' side as you turn, and the echoes come from everywhere.
        const pan = clamp(Math.sin(SPEAKERS - l.yaw) * 1.5, -0.75, 0.75);
        for (const part of DRY) song!.mix(part, 0.9 + 0.1 * liftUp, pan);
        song!.mix('reverb', 1.2 - 0.2 * liftUp);
        song!.mix('delay', 1);
        song!.tone({ hiss: 0.012 }, 0.4);
      }

      const nowLine = playing ? LINES.findIndex(line => at >= line.from && at < line.to) : -1;
      if (nowLine !== shownLine) {
        shownLine = nowLine;
        if (nowLine >= 0) write(LINES[nowLine]!.lines);
        setSaid(nowLine >= 0 ? LINES[nowLine]!.lines.join(' ') : '');
      }
      say += ((nowLine >= 0 ? 1 : 0) - say) * (1 - Math.exp(-dt * (calm ? 30 : 1.8)));

      if (video.current && video.current.readyState >= 2) scene.picture('uFilm', 0, video.current);
      scene.set('uRes', el.width, el.height);
      scene.set('uLook', l.yaw, l.pitch);
      scene.set('uZoom', l.zoom);
      scene.set('uTime', clock);
      scene.set('uDay', day);
      scene.set('uThrow', beam);
      scene.set('uLift', liftUp);
      scene.set('uHit', hit);
      scene.set('uSpin', spin);
      scene.set('uTurning', turning);
      scene.set('uSay', say);
      scene.set('uStill', calm ? 1 : 0);
      scene.set('uPerc', slow.perc);
      scene.set('uBass', slow.bass);
      if (placed[0] && placed[1]) scene.draw();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      scene.dispose();
    };
  }, []);

  const at = (event: PointerEvent<HTMLCanvasElement>) => thingAt(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY, look.current.yaw, look.current.pitch, look.current.zoom);
  const frame = (to: View) => {
    Object.assign(look.current, { view: to, wantYaw: 0, wantPitch: 0, wantTight: 1 });
    setView(to);
  };
  const touch = (thing: Thing) => {
    if (thing === 'player') (stems.current ? lift : play)();
    if (thing === 'records') setShelf(true);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const l = look.current;
    const box = event.currentTarget.getBoundingClientRect();
    if (l.drag) {
      // Dragging turns your head: the room follows your hand. Nothing moves until you drag.
      const dx = event.clientX - l.drag.x;
      const dy = event.clientY - l.drag.y;
      l.drag = { x: event.clientX, y: event.clientY, far: l.drag.far + Math.abs(dx) + Math.abs(dy) };
      const reach = l.zoom / box.height;
      l.wantYaw = clamp(l.wantYaw - dx * reach, -0.5 - VIEWS[l.view].yaw, 0.5 - VIEWS[l.view].yaw);
      l.wantPitch = clamp(l.wantPitch + dy * reach, -0.22 - VIEWS[l.view].pitch, 0.22 - VIEWS[l.view].pitch);
    }
    setOver(at(event));
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const l = look.current;
    if (event.key === 'Escape') {
      setReading(false);
      setShelf(false);
    }
    else if (event.key === 'ArrowLeft') l.wantYaw = clamp(l.wantYaw - 0.05, -0.5, 0.5);
    else if (event.key === 'ArrowRight') l.wantYaw = clamp(l.wantYaw + 0.05, -0.5, 0.5);
    else if (event.key === 'ArrowUp') l.wantPitch = clamp(l.wantPitch + 0.04, -0.22, 0.22);
    else if (event.key === 'ArrowDown') l.wantPitch = clamp(l.wantPitch - 0.04, -0.22, 0.22);
    else return;
    event.preventDefault();
  };

  return (
    <main className={css.scene} tabIndex={-1} onKeyDown={keys}>
      <canvas
        ref={canvas}
        className={`${css.canvas} ${over ? css.hand : css.grab}`}
        onPointerMove={move}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId);
          look.current.drag = { x: event.clientX, y: event.clientY, far: 0 };
          setShelf(false);
        }}
        onPointerUp={event => {
          const drag = look.current.drag;
          look.current.drag = null;
          if (drag && drag.far < 8) touch(at(event));
        }}
        onPointerCancel={() => (look.current.drag = null)}
        onWheel={event => (look.current.wantTight = clamp(look.current.wantTight * Math.exp(event.deltaY * 0.0015), 0.5 / VIEWS[look.current.view].tight, 1 / VIEWS[look.current.view].tight))}
        role="img"
        aria-label={
          on
            ? 'A dark gallery. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman, long ago.'
            : 'A white gallery wall with a wall-mounted record player and a shelf of records under it. The wall beside them is bare.'
        }
      />
      <video ref={video} src={FILM.src} muted loop playsInline preload="auto" hidden />
      <p className={css.heard} aria-live="polite">
        {said}
      </p>
      {shelf && !reading && (
        <div className={css.tray} role="group" aria-label="Records">
          <figure className={css.record}>
            <img src={cover} alt="" />
            <figcaption>
              <b>Ocean of Memories</b>
              <span>3:09 · {on ? 'playing' : 'on the player'}</span>
            </figcaption>
            <div>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  (on ? lift : play)();
                  setShelf(false);
                }}
              >
                {on ? 'Lift the needle' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShelf(false);
                  setReading(true);
                }}
              >
                Read the sleeve
              </button>
            </div>
          </figure>
          {[0, 1, 2].map(i => (
            <figure key={i} className={`${css.record} ${css.blank}`}>
              <span />
              <figcaption>
                <span>Empty sleeve</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <nav className={css.bar} aria-label="The gallery" style={{ opacity: reading ? 0 : 1, pointerEvents: reading ? 'none' : undefined }}>
        <p>
          <b>Ocean of Memories</b>
          <span>Patrick Morgan</span>
        </p>
        <button type="button" className={css.main} onClick={on ? lift : play}>
          {on ? 'Lift the needle' : 'Put the record on'}
        </button>
        <button type="button" aria-expanded={shelf} onClick={() => setShelf(open => !open)}>
          Records
        </button>
        <span className={css.rule} />
        {(Object.keys(VIEWS) as View[]).map(key => (
          <button key={key} type="button" aria-pressed={view === key} onClick={() => frame(key)}>
            {VIEWS[key].name}
          </button>
        ))}
      </nav>
      {reading && (
        <div className={css.sleeve} role="dialog" aria-label="The record's sleeve" onClick={() => setReading(false)}>
          <div className={css.sheet} onClick={event => event.stopPropagation()}>
            <button type="button" autoFocus onClick={() => setReading(false)}>
              Put it back
            </button>
            <small>Side one · 3:09</small>
            <h2>Ocean of Memories</h2>
            {LYRICS.map((verse, i) => (
              <p key={i}>
                {verse.map(text => (
                  <span key={text}>{text}</span>
                ))}
              </p>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
