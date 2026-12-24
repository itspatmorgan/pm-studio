import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, LINES, LOOP } from '../_data/flood';
import { LYRICS } from '../_data/lyrics';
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
const ROOM = { wide: 7.07, high: 3.6, far: 5, eye: 1.5, floor: 0.905 };
/** Which way the speakers and the screen are from where you stand, in radians to the right. */
const SPEAKERS = Math.atan2(-1.45, ROOM.far);
const SCREEN = Math.atan2(1.8, ROOM.far);
type Thing = 'player' | 'records' | null;

function load(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

/** What is on the wall where a point of the canvas looks: the same sums as the shader's camera. */
function thingAt(box: DOMRect, x: number, y: number, yaw: number, pitch: number): Thing {
  const wide = box.width / box.height;
  const zoom = 0.72 * clamp(1.25 / wide, 1, 1.7);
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  // Which way you are looking, in radians, and the drag that is turning your head.
  const look = useRef({ yaw: 0, pitch: 0, wantYaw: 0, wantPitch: 0, drag: null as null | { x: number; y: number; far: number } });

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
      const home = song ? SCREEN * 0.55 : 0;
      const turn = 1 - Math.exp(-dt * (calm ? 30 : 3.5));
      l.yaw += (home + l.wantYaw - l.yaw) * turn;
      l.pitch += (l.wantPitch - l.pitch) * turn;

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

  const at = (event: PointerEvent<HTMLCanvasElement>) => thingAt(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY, look.current.yaw, look.current.pitch);
  const touch = (thing: Thing) => {
    if (thing === 'player') (stems.current ? lift : play)();
    if (thing === 'records') setReading(true);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const l = look.current;
    const box = event.currentTarget.getBoundingClientRect();
    if (l.drag) {
      // Dragging turns your head, as it does on a phone.
      const dx = event.clientX - l.drag.x;
      const dy = event.clientY - l.drag.y;
      l.drag = { x: event.clientX, y: event.clientY, far: l.drag.far + Math.abs(dx) + Math.abs(dy) };
      l.wantYaw = clamp(l.wantYaw - (dx / box.height) * 1.1, -0.85, 0.85);
      l.wantPitch = clamp(l.wantPitch + (dy / box.height) * 1.1, -0.4, 0.4);
    } else if (event.pointerType === 'mouse') {
      // With a mouse, you look where the pointer is.
      l.wantYaw = ((event.clientX - box.left) / box.width - 0.5) * 0.9;
      l.wantPitch = -((event.clientY - box.top) / box.height - 0.5) * 0.45;
    }
    setOver(at(event));
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const l = look.current;
    if (event.key === 'Escape') setReading(false);
    else if (event.key === 'ArrowLeft') l.wantYaw = clamp(l.wantYaw - 0.08, -0.85, 0.85);
    else if (event.key === 'ArrowRight') l.wantYaw = clamp(l.wantYaw + 0.08, -0.85, 0.85);
    else if (event.key === 'ArrowUp') l.wantPitch = clamp(l.wantPitch + 0.06, -0.4, 0.4);
    else if (event.key === 'ArrowDown') l.wantPitch = clamp(l.wantPitch - 0.06, -0.4, 0.4);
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
        }}
        onPointerUp={event => {
          const drag = look.current.drag;
          look.current.drag = null;
          if (drag && drag.far < 8) touch(at(event));
        }}
        onPointerCancel={() => (look.current.drag = null)}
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
      <p className={css.plaque} style={{ opacity: on ? 0 : 1, pointerEvents: on ? 'none' : undefined }}>
        <b>Ocean of Memories</b>
        <span>Patrick Morgan · record, film, light</span>
        <button type="button" onClick={play} tabIndex={on ? -1 : 0}>
          Put the record on
        </button>
      </p>
      <div className={css.doing} style={{ opacity: on && !reading ? 1 : 0, pointerEvents: on && !reading ? undefined : 'none' }}>
        <button type="button" onClick={lift} tabIndex={on ? 0 : -1}>
          Lift the needle
        </button>
        <button type="button" onClick={() => setReading(true)} tabIndex={on ? 0 : -1}>
          Read the sleeve
        </button>
      </div>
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
