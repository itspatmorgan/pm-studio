import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import reel from '../hosted-media/found/memories.mp4';
import { pictured, stage, still, type Stage } from '../_lib/gl';
import { OCEAN } from '../_lib/oceanShader';
import { Stems, type StemId } from '../_lib/stems';
import css from './proofs.module.css';
import { Radio } from './Radio';

// Four films stand around the horizon, each with the part of the song that plays loudest when you face it.
// `at` is where, in radians from straight ahead; the shader places them the same way.
const MEMORIES: { at: number; says: string; part: StemId; heard: string }[] = [
  { at: -0.87, says: 'The beach at Coney Island, 1944', part: 'percussion', heard: 'percussion' },
  { at: -0.29, says: 'The Wonder Wheel, 1944', part: 'strings', heard: 'strings' },
  { at: 0.29, says: 'A family out on a lake, 1950s', part: 'bass', heard: 'bass' },
  { at: 0.87, says: 'Someone walking over to the camera, 1950s', part: 'piano', heard: 'piano' },
];
const SURFACE = 2.1;
const DEEP = -7;

export function Ocean() {
  const [on, setOn] = useState(pictured);
  const [under, setUnder] = useState(false);
  const [facing, setFacing] = useState(-1);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stems = useRef<Stems | null>(null);
  const look = useRef({ yaw: 0, pitch: -0.13 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const underNow = useRef(false);
  const facingNow = useRef(-1);

  const begin = useCallback(() => {
    if (stems.current) return;
    const song = (stems.current = new Stems());
    setOn(true);
    void video.current?.play().catch(() => {});
    void song.load().then(() => song.start());
  }, []);

  useEffect(() => () => stems.current?.dispose(), []);

  useEffect(() => {
    underNow.current = under;
    // Under the surface the song is heard as it's remembered: duller and a little slow. A stand-in for another version of it.
    stems.current?.tone(under ? { high: 750, speed: 0.9 } : {}, 0.6);
  }, [under]);

  useEffect(() => {
    const el = canvas.current;
    const sea: Stage | null = el && stage(el, OCEAN);
    if (!el || !sea) return;
    const calm = still();
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    const shown = pictured();
    let lit = shown ? 1 : 0;
    if (shown) void video.current?.play().catch(() => {});
    let camY = SURFACE;
    const slow = { bass: 0, strings: 0, reverb: 0, perc: 0, piano: 0 };
    const face = [0, 0, 0, 0];
    let filmed = false;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt * (calm ? 0.25 : 1);
      const song = stems.current;
      const aspect = sea.fit(Math.min(window.devicePixelRatio || 1, 1.5) * 0.8);
      if (song) lit = Math.min(1, lit + dt / 2.5);

      if (song?.playing) {
        const level = song.levels();
        slow.bass += (level.bass - slow.bass) * 0.04;
        slow.strings += (level.strings - slow.strings) * 0.02;
        slow.reverb += (level.reverb - slow.reverb) * 0.03;
        slow.perc += (level.percussion - slow.perc) * 0.3;
        slow.piano += (level.piano - slow.piano) * 0.2;
      }

      // Facing a film brings it up, and brings its part of the song forward. Turning moves every part across the ears.
      const { yaw, pitch } = look.current;
      let nearest = -1;
      MEMORIES.forEach((memory, i) => {
        const want = Math.max(0, 1 - Math.abs(yaw - memory.at) / 0.3);
        face[i]! += (want - face[i]!) * 0.06;
        if (want > 0.45) nearest = i;
        song?.mix(memory.part, 0.5 + 0.75 * face[i]!, Math.sin(memory.at - yaw) * 1.5);
      });
      song?.mix('guitar', 0.8, Math.sin(0.2 - yaw));
      song?.mix('reverb', underNow.current ? 1.3 : 0.9);
      song?.mix('delay', 0.8);
      if (nearest !== facingNow.current) {
        facingNow.current = nearest;
        setFacing(nearest);
      }

      const to = underNow.current ? DEEP : SURFACE;
      camY += (to - camY) * (1 - Math.exp(-dt * 1.5));
      const film = video.current;
      if (film && film.readyState >= 2) {
        sea.picture('uFilm', 0, film);
        filmed = true;
      }
      const time = song?.time() ?? (shown ? 30 : 0);
      // The sea is alone at first; the films come up once the song has filled in.
      const filmOn = filmed ? Math.min(1, Math.max(0, (time - 9) / 12)) : 0;

      sea.set('uRes', el.width, el.height);
      sea.set('uTime', clock);
      sea.set('uYaw', yaw);
      sea.set('uPitch', pitch + (camY < 0 ? 0.16 : 0));
      sea.set('uCamY', camY + (calm ? 0 : 0.12 * Math.sin(clock * 0.7)));
      sea.set('uFocal', aspect < 1 ? 0.95 : 1.5);
      sea.set('uLit', lit);
      sea.set('uFilmOn', Math.max(filmOn, camY < 0 && filmed ? 1 : 0));
      sea.set('uPiano', slow.piano);
      sea.set('uPerc', slow.perc);
      sea.set('uBass', slow.bass);
      sea.set('uStrings', slow.strings);
      sea.set('uReverb', slow.reverb);
      sea.set('uFace', face[0]!, face[1]!, face[2]!, face[3]!);
      sea.draw();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      sea.dispose();
    };
  }, []);

  const turn = (dYaw: number, dPitch = 0) => {
    look.current.yaw = Math.max(-1.2, Math.min(1.2, look.current.yaw + dYaw));
    look.current.pitch = Math.max(-0.4, Math.min(0.12, look.current.pitch + dPitch));
  };
  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (!d) return;
    turn(-(event.clientX - d.x) * 0.0032, (event.clientY - d.y) * 0.0016);
    d.x = event.clientX;
    d.y = event.clientY;
  };
  const up = () => {
    drag.current = null;
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if (!on) return;
    if (event.key === 'ArrowLeft') turn(-0.06);
    else if (event.key === 'ArrowRight') turn(0.06);
    else if (event.key === 'ArrowDown') setUnder(true);
    else if (event.key === 'ArrowUp') setUnder(false);
    else return;
    event.preventDefault();
  };

  const memory = MEMORIES[facing];
  return (
    <main className={css.scene} tabIndex={-1} onKeyDown={keys}>
      <canvas ref={canvas} className={`${css.canvas} ${css.look}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="A sea at night, moving with the song. Old films are reflected in it." role="img" />
      <video ref={video} crossOrigin="anonymous" src={reel} muted loop playsInline preload="auto" hidden />
      <div className={`${css.handoff} ${on ? css.gone : ''}`} aria-hidden={on}>
        <Radio bare onPower={begin} />
      </div>
      {on && (
        <div className={css.foot}>
          <p className={css.says} aria-live="polite">
            {memory ? (
              <>
                <b>{memory.says}</b> · {memory.heard}
              </>
            ) : under ? (
              'Under the surface'
            ) : (
              ''
            )}
          </p>
          <button type="button" className={css.button} onClick={() => setUnder(u => !u)}>
            {under ? 'Come up' : 'Go under'}
          </button>
        </div>
      )}
    </main>
  );
}
