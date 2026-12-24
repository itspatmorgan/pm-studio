import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { FILM, FLOODS_AT, LINES, LOOP } from '../_data/flood';
import { RECORDS, type Disc } from '../_data/records';
import night from '../hosted-media/gallery/treated-dark.jpg';
import noir from '../hosted-media/gallery/noir.jpg';
import room from '../hosted-media/gallery/treated.jpg';
import hall from '../hosted-media/found/gallery-murmur.m4a';
import { GALLERY } from '../_lib/galleryShader';
import { Listening } from '../_lib/listening';
import { sharedRoomMix } from '../_lib/sharedRoomMix';
import { Crate } from './Crate';
import { WallLabel } from './WallLabel';
import { stage, still, type Stage } from '../_lib/gl';
import { Stems, readStems } from '../_lib/stems';
import type { Turntable } from '../_lib/turntable';
import css from './proofs.module.css';

const wrap = (x: number, by: number) => ((x % by) + by) % by;
const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ease = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
/** The Unknown Arts design system's serif, for the lettering on the wall. */
const SERIF = 'Newsreader, Georgia, serif';
const DRY = ['piano', 'guitar', 'percussion', 'bass', 'strings'] as const;
/** Half of what the photograph's lens takes in, as tangents: the same numbers the shader has. */
const TAKES = { x: 0.75, y: 0.421875 };
/** Which way the speakers are from where you stand, in radians to the right. */
const SPEAKERS = Math.atan((0.392 - 0.5) * 2 * TAKES.x);
type Thing = 'player' | 'records' | 'film' | null;
/** The film on the wall, in the photograph: its middle and half its size. The shader has the same numbers. */
const FILM_AT = { u: 0.655, v: 0.42, wide: 0.1228, high: 0.164 };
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
  if (u > 0.275 && u < 0.545 && v > 0.63 && v < 0.76) return 'records';
  if (Math.abs(u - FILM_AT.u) < FILM_AT.wide && Math.abs(v - FILM_AT.v) < FILM_AT.high) return 'film';
  return null;
}

/** Where a point of the photograph is on the canvas, in pixels: thingAt the other way round. */
function placeOf(el: HTMLCanvasElement, u: number, v: number, { yaw, pitch, zoom }: { yaw: number; pitch: number; zoom: number }) {
  let x = (u - 0.5) * 2 * TAKES.x;
  let y = (0.5 - v) * 2 * TAKES.y;
  let z = 1;
  [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
  [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
  return { x: el.clientWidth / 2 + (x / z / zoom) * el.clientHeight, y: el.clientHeight / 2 - (y / z / zoom) * el.clientHeight };
}

/** A gallery you stand in: a record player and its records on the wall, and a projector behind you. */
export function Gallery() {
  const [on, setOn] = useState(false);
  /** The record on the platter, whether or not it is playing. */
  const [record, setRecord] = useState<Disc>(RECORDS[0]!);
  const platter = useRef(record);
  const [choosing, setChoosing] = useState(false);
  const [over, setOver] = useState<Thing>(null);
  const [said, setSaid] = useState('');
  const [volume, setVolume] = useState(0.7);
  const loud = useRef(0.7);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** The lettering under the film: what is playing, and how far in. */
  const label = useRef<HTMLDivElement>(null);
  /** How far through the record is, for that lettering. */
  const through = useRef(0);
  const stems = useRef<Stems | Turntable | null>(null);
  /** Everything heard: the room, the people in it, the record. It starts at your first press, since a browser allows nothing sooner. */
  const sound = useRef<Listening | null>(null);
  const wake = useCallback(() => {
    sound.current ??= new Listening(hall, sharedRoomMix.now().mix, sharedRoomMix.now().cuts);
    sound.current.wake();
    // The first record is read ahead, so the hall never fades into a silence. The others are streamed.
    if (!platter.current.src) readStems().catch(() => {});
    return sound.current;
  }, []);
  /** Whether you have stepped up to the film. */
  const close = useRef(false);
  // Which way you are looking, in radians, and the drag that is turning your head.
  const look = useRef({ yaw: 0, pitch: 0, zoom: 0, wantYaw: 0, wantPitch: 0, wantTight: 1, drag: null as null | { x: number; y: number; far: number } });

  const play = useCallback(() => {
    if (stems.current) return;
    const room = wake();
    const { src, gain } = platter.current;
    const song = (stems.current = src ? room.turntable(src, gain, () => ended.current()) : room.record());
    song.volume(loud.current);
    setOn(true);
    const reel = platter.current.film;
    const film = reel ? video.current : null;
    if (film && reel) {
      if (film.getAttribute('src') !== reel.src) film.src = reel.src;
      film.currentTime = 0;
      film.playbackRate = reel.seconds / platter.current.seconds;
      void film.play().catch(() => {});
    }
    // The hall gives way only as the music begins, so there is never a silence between them.
    void song.load().then(() => {
      if (stems.current !== song) return;
      room.speakers.arrive(sharedRoomMix.now().mix);
      song.start();
      room.murmur.present(false);
      if (film) film.currentTime = 0;
    }).catch(() => stems.current === song && ended.current());
  }, [wake]);
  const lift = useCallback(() => {
    if (!stems.current) return;
    stems.current?.dispose();
    stems.current = null;
    video.current?.pause();
    setOn(false);
    sound.current?.murmur.present(true);
    if (close.current) {
      close.current = false;
      Object.assign(look.current, { wantYaw: 0, wantPitch: 0, wantTight: 1 });
    }
  }, []);

  /** When a record runs out the needle lifts by itself, and the room comes back. */
  const ended = useRef(lift);
  ended.current = lift;
  /** Puts a record on, taking off whatever was playing. The hall stays back in between. */
  const put = useCallback(
    (next: Disc) => {
      setChoosing(false);
      if (stems.current && platter.current === next) return;
      stems.current?.dispose();
      stems.current = null;
      video.current?.pause();
      through.current = 0;
      platter.current = next;
      setRecord(next);
      play();
      if (close.current) {
        close.current = false;
        Object.assign(look.current, { wantYaw: 0, wantPitch: 0, wantTight: 1 });
      }
      // An upright phone can't take in the player and the film together, so it turns to the film.
      const el = canvas.current;
      if (next.film && el && el.clientWidth < el.clientHeight) {
        close.current = true;
        look.current.wantYaw = Math.atan((FILM_AT.u - 0.5) * 2 * TAKES.x);
      }
    },
    [play],
  );

  // The room's sound follows its mix, as it is set on the Sound Board or in its file.
  useEffect(() => {
    const leave = sharedRoomMix.subscribe(() => sound.current?.shape(sharedRoomMix.now().mix, sharedRoomMix.now().cuts));
    return () => void leave();
  }, []);

  useEffect(
    () => () => {
      stems.current?.dispose();
      sound.current?.dispose();
      sound.current = null;
    },
    [],
  );

  useEffect(() => {
    const el = canvas.current;
    const scene: Stage | null = el && stage(el, GALLERY);
    if (!el || !scene) return;
    const calm = still();
    const photos = [load(room), load(night), load(noir)];
    const placed = [false, false, false];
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

    // The lettering on the wall, as a gallery puts a show's name by the door.
    const title = document.createElement('canvas');
    title.width = 1024;
    title.height = 768;
    const letter = () => {
      const ink = title.getContext('2d')!;
      ink.fillStyle = '#000';
      ink.fillRect(0, 0, title.width, title.height);
      ink.fillStyle = '#fff';
      ink.textBaseline = 'alphabetic';
      ink.font = `400 112px ${SERIF}`;
      ink.fillText('Unknown Arts', 70, 292);
      ink.fillText('Listening Room', 70, 408);
      ink.font = `italic 400 46px ${SERIF}`;
      ink.fillText('Patrick Morgan', 74, 500);
      scene.picture('uTitle', 4, title);
    };
    letter();
    // The typefaces may still be on their way; letter the wall again once they are here.
    void Promise.all([document.fonts.load(`112px ${SERIF}`), document.fonts.load(`italic 46px ${SERIF}`)]).then(letter, () => {});

    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let before = last;
    let eased = last;
    let pace = 16;
    let sharp = 1.5;
    let trying = true;
    let was = 100;
    let shown = -1;
    let day = 1;
    let blinds = 0;
    let sun = 0;
    let water = 0;
    let tint = RECORDS[0]!.film!.tint;
    const middle = [1, 1, 1];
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
      // A machine that can't keep up gets a softer picture rather than a slower one.
      if (now - before > 250) {
        // The page was put away, not slow.
        pace = 16;
        eased = now;
      } else pace += (now - before - pace) * 0.03;
      before = now;
      if (trying && now - eased > 2500) {
        // Turning it down only counts if it helped; if something else is slow, the sharpness comes back for good.
        if (sharp < 1.5 && pace > was * 0.92) {
          sharp = Math.min(1.5, sharp + 0.2);
          trying = false;
        } else if (pace > 21 && sharp > 0.9) sharp -= 0.2;
        was = pace;
        eased = now;
      }
      scene.fit(Math.min(window.devicePixelRatio || 1, sharp));
      photos.forEach((photo, i) => {
        if (placed[i] || !photo.complete || !photo.naturalWidth) return;
        scene.picture(['uRoom', 'uNight', 'uNoir'][i]!, [1, 2, 5][i]!, photo);
        placed[i] = true;
      });

      const playing = !!song?.playing;
      const disc = platter.current;
      const film = video.current;
      const showing = playing && !!disc.film && film?.getAttribute('src') === disc.film.src && film.readyState >= 2;
      const along = playing ? song!.time() : 0;
      // Only the first record is played from its parts, round and round, with words and a chorus.
      const sung = playing && !disc.src;
      const at = sung ? wrap(along, LOOP) : 0;
      through.current = sung ? at / LOOP : Math.min(1, along / disc.seconds);
      // Putting the record on takes the gallery's lights down; then the projector comes up. Lifting the needle undoes both.
      day += ((song ? disc.day : 1) - day) * (1 - Math.exp(-dt * (song ? 0.9 : 1.6)));
      beam += ((showing ? 1 : 0) - beam) * (1 - Math.exp(-dt * (showing ? 1.1 : 4)));
      blinds += ((song && disc.light === 'blinds' ? 1 : 0) - blinds) * (1 - Math.exp(-dt * (calm ? 30 : 0.7)));
      sun += ((song && disc.light === 'sun' ? 1 : 0) - sun) * (1 - Math.exp(-dt * (calm ? 30 : 0.7)));
      water += ((song && disc.light === 'water' ? 1 : 0) - water) * (1 - Math.exp(-dt * (calm ? 30 : 0.6)));
      disc.label.forEach((v, i) => (middle[i]! += (v - middle[i]!) * (1 - Math.exp(-dt * 3))));
      turning += ((song ? 1 : 0) - turning) * (1 - Math.exp(-dt * 1.5));
      // Thirty-three and a third turns a minute.
      spin = (spin + dt * turning * ((2 * Math.PI * 100) / 3 / 60)) % (2 * Math.PI);

      if (showing && film && disc.film) {
        tint = disc.film.tint;
        const to = Math.min(through.current * disc.film.seconds, disc.film.seconds - 0.1);
        if (!film.seeking && Math.abs(film.currentTime - to) > 0.25) film.currentTime = to;
      }
      if (sung && song instanceof Stems) {
        const level = song.levels();
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.bass += (level.bass - slow.bass) * 0.06;
      }

      // The chorus lifts the lamp and the room with it; the frame on the wall stays where it is.
      const chorus = ease((at - FLOODS_AT) / 0.6) * (1 - ease((at - (LOOP - 1.5)) / 1.5));
      liftUp += (chorus - liftUp) * (1 - Math.exp(-dt * 6));
      const bar = Math.floor(at / (LOOP / 24));
      if (bar !== barWas) {
        if (sung && at >= FLOODS_AT && barWas >= 0 && !calm) hit = bar === 16 ? 1 : 0.3;
        barWas = bar;
      }
      hit *= Math.exp(-dt * 7);

      // Your head turns toward the screen when the film starts, and back when it stops. You can always look elsewhere.
      const wide = el.width / Math.max(1, el.height);
      const widest = fit(wide);
      // You can turn as far as the photograph goes. Closer in, there is more to look round at.
      const tight = widest * l.wantTight;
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

      if (label.current) {
        // The lettering keeps its place on the wall as you look about: under the film, or under the room's name.
        const left = song ? FILM_AT.u - FILM_AT.wide : 0.5485;
        const under = !song ? 0.5 : disc.film ? FILM_AT.v + FILM_AT.high + 0.014 : 0.545;
        const from = placeOf(el, left, under, l);
        const to = placeOf(el, FILM_AT.u + FILM_AT.wide, under, l);
        const low = to.x - from.x < 230 || from.x < 12 || to.x > el.clientWidth - 8 || from.y < 0 || from.y > el.clientHeight - 90;
        label.current.toggleAttribute('data-low', low);
        label.current.style.width = song ? `${to.x - from.x}px` : 'auto';
        label.current.style.transform = `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)`;
      }

      if (playing) {
        // The music fills the room. It leans only slightly toward the speakers as you turn; nothing else is heard.
        const pan = clamp(Math.sin(SPEAKERS - l.yaw) * 1.2, -0.3, 0.3);
        const mix = sharedRoomMix.now().mix;
        if (!(song instanceof Stems)) song!.pan(pan);
        else {
          for (const part of DRY) song.mix(part, mix[`stem.${part}`] / 100 + 0.1 * liftUp, pan);
          song.mix('reverb', Math.max(0, mix['stem.reverb'] / 100 - 0.2 * liftUp));
          song.mix('delay', mix['stem.delay'] / 100);
        }
      }

      const nowLine = sung ? LINES.findIndex(line => at >= line.from && at < line.to) : -1;
      if (nowLine !== shownLine) {
        shownLine = nowLine;
        if (nowLine >= 0) write(LINES[nowLine]!.lines);
        setSaid(nowLine >= 0 ? LINES[nowLine]!.lines.join(' ') : '');
      }
      say += ((nowLine >= 0 ? 1 : 0) - say) * (1 - Math.exp(-dt * (calm ? 30 : 1.8)));

      if (showing && film && film.currentTime !== shown) {
        shown = film.currentTime;
        scene.picture('uFilm', 0, film);
      }
      scene.set('uRes', el.width, el.height);
      scene.set('uLook', l.yaw, l.pitch);
      scene.set('uZoom', l.zoom);
      scene.set('uTime', clock);
      scene.set('uDay', day);
      scene.set('uBlinds', blinds);
      scene.set('uSun', sun);
      scene.set('uWater', water);
      scene.set('uTint', ...tint);
      scene.set('uLabel', middle[0]!, middle[1]!, middle[2]!);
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
    if (thing === 'records') setChoosing(true);
    if (thing === 'film' && stems.current && platter.current.film) step(!close.current);
  };
  /** Step up to the film so it fills your view, or step back to the room. It is always your choice. */
  const step = (nearer: boolean) => {
    const el = canvas.current;
    if (!el) return;
    close.current = nearer;
    const wide = el.clientWidth / Math.max(1, el.clientHeight);
    const frame = Math.max(2 * FILM_AT.high * 2 * TAKES.y, (2 * FILM_AT.wide * 2 * TAKES.x) / wide) * 1.34;
    Object.assign(
      look.current,
      nearer
        ? { wantYaw: Math.atan((FILM_AT.u - 0.5) * 2 * TAKES.x), wantPitch: Math.atan((0.5 - FILM_AT.v) * 2 * TAKES.y) - 0.035, wantTight: clamp(frame / fit(wide), 0.3, 1) }
        : { wantYaw: 0, wantPitch: 0, wantTight: 1 },
    );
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
    const thing = at(event);
    setOver(thing === 'film' && !(stems.current && platter.current.film) ? null : thing);
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const l = look.current;
    if (event.key === 'Escape') {
      if (close.current) step(false);
    }
    else if (event.key === ' ' && event.target === event.currentTarget) (stems.current ? lift : play)();
    else if (event.key === 'ArrowLeft') l.wantYaw -= 0.05;
    else if (event.key === 'ArrowRight') l.wantYaw += 0.05;
    else if (event.key === 'ArrowUp') l.wantPitch += 0.04;
    else if (event.key === 'ArrowDown') l.wantPitch -= 0.04;
    else return;
    event.preventDefault();
  };

  return (
    <main
      className={css.scene}
      tabIndex={-1}
      onKeyDown={keys}
      onPointerDownCapture={() => {
        if (sound.current) return;
        const { murmur } = wake();
        // A press that puts the record on should not be met by a room full of voices first.
        window.setTimeout(() => !stems.current && murmur.present(true), 150);
      }}
      // A finger only counts as a press once it's lifted.
      onPointerUpCapture={() => sound.current?.wake()}
    >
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
        onWheel={event => (look.current.wantTight = clamp(look.current.wantTight * Math.exp(event.deltaY * 0.0015), 0.3, 1))}
        role="img"
        aria-label={
          on
            ? record.room
            : 'A listening room in daylight: a wall-mounted record player with a shelf of records under it, oak slats behind them and wool acoustic panels on the walls, an olive tree, two beanbags on a Persian rug with a mug and an open notebook between them, floor cushions, candles and dried grasses in the corner, a tall window with a linen curtain. On the wall beside the player, in plain lettering: Unknown Arts Listening Room, Patrick Morgan.'
        }
      />
      <video ref={video} src={FILM.src} muted loop playsInline preload="auto" hidden />
      <p className={css.heard} aria-live="polite">
        {said}
      </p>
      {!choosing && (
        <WallLabel
          place={label}
          record={record}
          on={on}
          through={through}
          volume={volume}
          onStop={lift}
          onChoose={() => setChoosing(true)}
          onSeek={to => stems.current?.seek(to * record.seconds)}
          onVolume={level => {
            loud.current = level;
            setVolume(level);
            stems.current?.volume(level);
          }}
        />
      )}
      {choosing && <Crate playing={on ? record.id : null} first={record.id} onPick={put} onClose={() => setChoosing(false)} />}
    </main>
  );
}
