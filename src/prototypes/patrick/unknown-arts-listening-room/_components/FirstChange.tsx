import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import film from '../_records/ocean/hosted-media/film.mp4';
import mix from '../_records/ocean/hosted-media/mix.m4a';
import { FIRST_CHANGE } from '../_lib/firstChangeShader';
import { pictured, stage, still } from '../_lib/gl';
import bare from '../assets/first-change/bare.webp';
import day from '../assets/first-change/day.webp';
import mask from '../assets/first-change/mask.png';
import night from '../assets/first-change/night.webp';
import sea from '../assets/first-change/sea.webp';
import tide from '../assets/first-change/tide.webp';
import css from './first-change.module.css';

const PICTURES = { uDayP: day, uNight: night, uBare: bare, uTideP: tide, uSea: sea, uMask: mask };
const FILM = Object.keys(PICTURES).length;
/** When the song is over, in seconds, with its last note rung out. */
const END = 195.5;

const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ramp = (x: number, from: number, to: number) => clamp((x - from) / (to - from), 0, 1);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const picture = (src: string) =>
  new Promise<HTMLImageElement>((done, failed) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => failed(new Error(`Could not load ${src}`));
    image.src = src;
  });

// Where the change has got to at each moment of the song: the tide first, then the walls. It all goes back before the last note.
const tideAt = (s: number) => Math.min(ramp(s, 1, 10), 1 - ramp(s, END - 13, END - 3));
const wallsAt = (s: number) => Math.min(ramp(s, 5, 20), 1 - ramp(s, END - 24, END - 9));

export function FirstChange() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const [hand, setHand] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const song = useRef<HTMLAudioElement>(null);
  const reel = useRef<HTMLVideoElement>(null);
  /** The room turned by hand, 0 to 1. Null leaves it to the song. */
  const byHand = useRef<number | null>(null);
  const look = useRef({ yaw: 0, pitch: 0 });
  const held = useRef<{ x: number; y: number } | null>(null);

  const play = useCallback((from?: number) => {
    const audio = song.current;
    if (!audio) return;
    byHand.current = null;
    if (from !== undefined) audio.currentTime = from;
    setOn(true);
    void audio.play().catch(() => setOn(false));
    void reel.current?.play().catch(() => {});
  }, []);
  const lift = useCallback(() => {
    song.current?.pause();
    reel.current?.pause();
    if (song.current) song.current.currentTime = 0;
    setOn(false);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const audio = song.current;
    const video = reel.current;
    const room = el && stage(el, FIRST_CHANGE);
    if (!el || !audio || !video || !room) {
      setFailed(true);
      return;
    }
    const calm = still();
    const shown = pictured();
    if (shown) byHand.current = 0.56;
    let gone = false;
    let frame = 0;
    let last = performance.now();
    let time = 0;
    let water = 0;
    let walls = 0;
    let light = 1;
    let beam = 0;
    let filmed = -1;
    let told = '';
    const turned = { yaw: 0, pitch: 0 };
    const toward = (x: number, to: number, seconds: number, dt: number) =>
      Math.abs(to - x) < dt / seconds ? to : x + (Math.sign(to - x) * dt) / seconds;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      const s = audio.currentTime;
      const playing = !audio.paused;
      const by = byHand.current;
      if (by !== null) {
        const near = shown ? 1 : 1 - Math.exp(-dt * 9);
        water += (ramp(by, 0, 0.5) - water) * near;
        walls += (ramp(by, 0.22, 1) - walls) * near;
        light += (1 - ramp(by, 0, 0.16) - light) * near;
      } else {
        water = toward(water, playing ? tideAt(s) : 0, playing ? 5 : 4.5, dt);
        walls = toward(walls, playing ? wallsAt(s) : 0, playing ? 7 : 6, dt);
        const lights = playing ? (s > END - 5 ? 0.9 : 0) : walls < 0.15 && water < 0.3 ? 1 : 0;
        light += (lights - light) * (1 - Math.exp(-dt));
      }
      const throwing = playing && video.readyState >= 2 && s > 1.5 && s < END - 6;
      beam += ((throwing ? 1 : 0) - beam) * (1 - Math.exp(-dt * 1.2));
      if (video.readyState >= 2 && video.currentTime !== filmed) {
        filmed = video.currentTime;
        room.picture('uFilm', FILM, video);
      }
      if (playing && !video.seeking && Math.abs(video.currentTime - s) > 0.25) video.currentTime = s;

      const aspect = room.fit(Math.min(window.devicePixelRatio || 1, 1.5));
      const zoom = Math.min(0.421875, 0.75 / aspect) * 0.93;
      const yaw = Math.max(0, Math.atan(0.75) - Math.atan(aspect * zoom) - 0.012);
      const pitch = Math.max(0, Math.atan(0.421875) - Math.atan(zoom) - 0.012);
      look.current.yaw = clamp(look.current.yaw, -yaw, yaw);
      look.current.pitch = clamp(look.current.pitch, -pitch, pitch);
      const near = 1 - Math.exp(-dt * 7);
      turned.yaw += (look.current.yaw - turned.yaw) * near;
      turned.pitch += (look.current.pitch - turned.pitch) * near;

      room.set('uRes', el.width, el.height);
      room.set('uLook', turned.yaw, turned.pitch);
      room.set('uZoom', zoom);
      room.set('uTime', time);
      room.set('uDay', light);
      room.set('uTide', water);
      room.set('uTurn', walls);
      room.set('uThrow', beam);
      room.set('uSwell', playing ? 0.45 : 0.3);
      room.set('uMove', calm ? 0 : 1);
      room.draw();

      const says = clock(s);
      if (says !== told) {
        told = says;
        setAt(s);
      }
      if (by === null) setHand(Math.round((walls > 0 ? 0.22 + walls * 0.78 : water * 0.22) * 200) / 200);
    };

    void Promise.all(Object.values(PICTURES).map(picture)).then(
      images => {
        if (gone) return;
        Object.keys(PICTURES).forEach((name, unit) => room.picture(name, unit, images[unit]!));
        const dark = document.createElement('canvas');
        dark.width = dark.height = 2;
        room.picture('uFilm', FILM, dark);
        setReady(true);
        frame = requestAnimationFrame(draw);
      },
      () => !gone && setFailed(true),
    );
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      room.dispose();
    };
  }, []);

  const grab = (e: PointerEvent<HTMLCanvasElement>) => {
    held.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!held.current) return;
    const scale = 1.1 / e.currentTarget.clientHeight;
    look.current.yaw -= (e.clientX - held.current.x) * scale;
    look.current.pitch += (e.clientY - held.current.y) * scale;
    held.current = { x: e.clientX, y: e.clientY };
  };
  const drop = () => {
    held.current = null;
  };

  return (
    <main className={css.scene}>
      <canvas
        ref={canvas}
        className={css.canvas}
        role="img"
        aria-label="A listening room with a record player on the wall and beanbags on a rug. While the record plays it turns into a stone hall by the sea."
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <audio ref={song} src={mix} preload="metadata" onEnded={lift} />
      <video ref={reel} crossOrigin="anonymous" src={film} muted playsInline preload="metadata" hidden />
      {failed ? (
        <p className={css.failed}>This room could not be drawn here.</p>
      ) : (
        <div className={css.desk}>
          <button className={css.play} disabled={!ready} onClick={() => (on ? lift() : play())}>
            {on ? 'Lift the needle' : 'Play'}
          </button>
          <label className={css.song}>
            <span>{clock(at)}</span>
            <input
              type="range"
              min={0}
              max={END}
              step={1}
              value={at}
              disabled={!ready}
              aria-label="Place in the song"
              onChange={e => play(Number(e.target.value))}
            />
          </label>
          <button disabled={!ready} onClick={() => play(END - 30)}>
            See the ending
          </button>
          <label className={css.hand}>
            Room
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={hand}
              disabled={!ready}
              aria-label="Turn the room by hand"
              onChange={e => {
                byHand.current = Number(e.target.value);
                setHand(byHand.current);
              }}
            />
            Sea
          </label>
        </div>
      )}
    </main>
  );
}
