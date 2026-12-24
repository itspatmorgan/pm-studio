import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, LINES, LOOP } from '../_data/flood';
import { LYRICS } from '../_data/lyrics';
import night from '../hosted-media/gallery/wide-dark.jpg';
import room from '../hosted-media/gallery/wide.jpg';
import { GALLERY } from '../_lib/galleryShader';
import { Panel } from './Panel';
import { stage, still, type Stage } from '../_lib/gl';
import { RoomSound } from '../_lib/roomSound';
import { Stems } from '../_lib/stems';

/** How long the needle rides the run-in groove before the music. */
const RUN_IN = 1.5;
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ease = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const DRY = ['piano', 'guitar', 'percussion', 'bass', 'strings'] as const;
/** Half of what the photograph's lens takes in, as tangents: the same numbers the shader has. */
const TAKES = { x: 0.75, y: 0.421875 };
/** Which way the speakers are from where you stand, in radians to the right. */
const SPEAKERS = Math.atan((0.39 - 0.5) * 2 * TAKES.x);
type Thing = 'player' | 'records' | null;
/** The widest frame: nearly the whole photograph, with a little left over to look around in. */
const fit = (wide: number) => Math.min((2 * TAKES.x * 0.88) / wide, 2 * TAKES.y * 0.88);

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
  const u = 0.5 + dx / dz / (2 * TAKES.x);
  const v = 0.5 - dy / dz / (2 * TAKES.y);
  if (u > 0.28 && u < 0.5 && v > 0.42 && v < 0.56) return 'player';
  if (u > 0.275 && u < 0.5 && v > 0.63 && v < 0.76) return 'records';
  return null;
}

/** A gallery you stand in: a record player and its records on the wall, and a projector behind you. */
export function Gallery() {
  const [on, setOn] = useState(false);
  const [reading, setReading] = useState(false);
  const [over, setOver] = useState<Thing>(null);
  const [said, setSaid] = useState('');
  const [volume, setVolume] = useState(0.7);
  const loud = useRef(0.7);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  const sounds = useRef<RoomSound | null>(null);
  /** The room starts to sound at the first press anywhere, since a browser allows nothing sooner. */
  const wake = useCallback(() => (sounds.current ??= new RoomSound()), []);
  // Which way you are looking, in radians, and the drag that is turning your head.
  const look = useRef({ yaw: 0, pitch: 0, zoom: 0, wantYaw: 0, wantPitch: 0, wantTight: 1, drag: null as null | { x: number; y: number; far: number } });

  const play = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    song.volume(loud.current);
    setOn(true);
    const film = video.current;
    if (film) {
      film.currentTime = 0;
      film.playbackRate = FILM.seconds / LOOP;
      void film.play().catch(() => {});
    }
    const sound = wake();
    sound.needle(RUN_IN);
    sound.projector(true);
    const ready = new Promise(done => window.setTimeout(done, RUN_IN * 1000));
    void Promise.all([song.load(), ready]).then(() => {
      if (stems.current !== song) return;
      if (film) film.currentTime = 0;
      song.start();
    });
  }, [wake]);
  const lift = useCallback(() => {
    if (!stems.current) return;
    sounds.current?.lift();
    sounds.current?.projector(false);
    stems.current?.dispose();
    stems.current = null;
    video.current?.pause();
    setOn(false);
  }, []);

  useEffect(
    () => () => {
      stems.current?.dispose();
      sounds.current?.dispose();
    },
    [],
  );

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
      const wide = el.width / Math.max(1, el.height);
      const widest = fit(wide);
      // You can turn as far as the photograph goes. Closer in, there is more to look round at.
      const tight = l.zoom || widest;
      const yawMost = Math.max(0, Math.atan(TAKES.x) - Math.atan((tight * wide) / 2)) + 0.02;
      const pitchMost = Math.max(0, Math.atan(TAKES.y) - Math.atan(tight / 2));
      l.wantYaw = clamp(l.wantYaw, -yawMost, yawMost);
      l.wantPitch = clamp(l.wantPitch, -pitchMost, pitchMost);
      // The camera moves slowly, and when left alone it breathes a little, as a held camera does.
      const turn = 1 - Math.exp(-dt * (calm ? 30 : l.drag ? 9 : 1.6));
      const sway = calm || l.drag ? 0 : 1;
      l.yaw += (l.wantYaw + sway * Math.sin(clock * 0.13) * 0.005 - l.yaw) * turn;
      l.pitch += (l.wantPitch + sway * Math.sin(clock * 0.1 + 2) * 0.003 - l.pitch) * turn;
      const zoom = widest * l.wantTight;
      l.zoom = l.zoom ? l.zoom + (zoom - l.zoom) * turn : zoom;

      if (playing) {
        // The music is in the room: it comes from the speakers' side as you turn, and the echoes come from everywhere.
        const pan = clamp(Math.sin(SPEAKERS - l.yaw) * 2.6, -0.75, 0.75);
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
  const touch = (thing: Thing) => {
    if (thing === 'player') (stems.current ? lift : play)();
    if (thing === 'records') setReading(true);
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
      l.wantYaw -= dx * reach;
      l.wantPitch += dy * reach;
    }
    setOver(at(event));
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const l = look.current;
    if (event.key === 'Escape') setReading(false);
    else if (event.key === 'ArrowLeft') l.wantYaw -= 0.05;
    else if (event.key === 'ArrowRight') l.wantYaw += 0.05;
    else if (event.key === 'ArrowUp') l.wantPitch += 0.04;
    else if (event.key === 'ArrowDown') l.wantPitch -= 0.04;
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
          wake();
        }}
        onPointerUp={event => {
          const drag = look.current.drag;
          look.current.drag = null;
          if (drag && drag.far < 8) touch(at(event));
        }}
        onPointerCancel={() => (look.current.drag = null)}
        onWheel={event => (look.current.wantTight = clamp(look.current.wantTight * Math.exp(event.deltaY * 0.0015), 0.4, 1))}
        role="img"
        aria-label={
          on
            ? 'A dark gallery at night, moonlight on the floor. A record turns on the wall-mounted player, and a projector behind you throws an old film onto the wall: a man and a woman, long ago.'
            : 'A white gallery room in daylight: a wall-mounted record player with a shelf of records under it, an olive tree, a bench, a tall window. The wall beside the player is bare.'
        }
      />
      <video ref={video} src={FILM.src} muted loop playsInline preload="auto" hidden />
      <p className={css.heard} aria-live="polite">
        {said}
      </p>
      <Panel
        on={on}
        hidden={reading}
        volume={volume}
        onStart={play}
        onStop={lift}
        onSleeve={() => setReading(true)}
        onTouch={() => wake().key()}
        onVolume={level => {
          loud.current = level;
          setVolume(level);
          stems.current?.volume(level);
        }}
      />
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
