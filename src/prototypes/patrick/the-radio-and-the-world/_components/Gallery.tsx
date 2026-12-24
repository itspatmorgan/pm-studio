import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RECORDS, type Disc, type Holds } from '../_data/records';
import night from '../hosted-media/gallery/treated-dark.jpg';
import noir from '../hosted-media/gallery/noir.jpg';
import room from '../hosted-media/gallery/treated.jpg';
import hall from '../hosted-media/found/gallery-murmur.m4a';
import { GALLERY } from '../_lib/galleryShader';
import { Listening } from '../_lib/listening';
import type { RoomMix } from '../_lib/roomMix';
import { sharedRoomMix } from '../_lib/sharedRoomMix';
import { Desk, ROOM, isPlain, plainFaders, type Faders } from './Desk';
import { Shelf } from './Shelf';
import { WallLabel } from './WallLabel';
import { EVERY } from '../_data/presence';
import { stage, still, type Stage } from '../_lib/gl';
import { LAST, PHOTO, SLOTS, Sleeves, fromMiddle, hangAt, lookAt } from '../_lib/sleeves';
import { Reactions } from '../_lib/reactions';
import type { Turntable } from '../_lib/turntable';
import css from './proofs.module.css';

const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x));
const ease = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
/** The Unknown Arts design system's serif, for the lettering on the wall. */
const SERIF = 'Newsreader, Georgia, serif';
/** Half of what the photograph's lens takes in, as tangents: the same numbers the shader has. */
const TAKES = { x: 0.75, y: 0.421875 };
/** Which way the speakers are from where you stand, in radians to the right. */
const SPEAKERS = Math.atan((0.392 - 0.5) * 2 * TAKES.x);
type Thing = 'player' | 'records' | 'film' | 'candles' | null;
/** The film on the wall, in the photograph: its middle and half its size. The shader has the same numbers. */
const FILM_AT = { u: 0.655, v: 0.42, wide: 0.1228, high: 0.164 };
/** How far up one instrument is, as the room sees it: 1 as it was mixed. */
const reach = (faders: Faders, id: string) => {
  const fader = faders[id];
  return !fader ? 1 : fader.off ? 0 : fader.at / 100;
};
/** And as you hear it. */
const loudness = (faders: Faders, id: string) => reach(faders, id) ** 2;
/** The room's own sound, with as much of it round the record as the desk asks for. */
function roomFor(faders: Faders): RoomMix {
  const { mix } = sharedRoomMix.now();
  const at = reach(faders, ROOM);
  return at >= 1 ? mix : { ...mix, 'music.reverb': mix['music.reverb'] * at };
}
/** Past the mark the walls move back: how far, 0 to 1. */
const opened = (faders: Faders) => clamp((reach(faders, ROOM) - 1) / 3, 0, 1);
/** How much of one instrument there is at a moment of the song, 0 to 1. */
function present(curve: number[] | undefined, at: number) {
  if (!curve) return 1;
  const x = clamp(at / EVERY, 0, curve.length - 1);
  const i = Math.floor(x);
  const here = curve[i]!;
  return here + ((curve[i + 1] ?? here) - here) * (x - i);
}
/**
 * Where the tonearm is: how far its needle is from the middle of the record, and the way it points to put it there. The
 * photograph gives the sizes: the arm's pivot is 0.0486 from the middle of the record and the arm is 0.0502 long.
 */
function armTo(needle: number) {
  const [far, long] = [0.0486, 0.0502];
  return Math.atan2(0.0245, -0.042) - Math.acos((far * far + long * long - needle * needle) / (2 * far * long));
}
/** The needle's way in, from the first groove to the last, and where it rests when no record is on. */
const GROOVES = { first: 0.0264, last: 0.0116, parked: 0.0335 };
/** What is left of each part of the room while its instrument rests: it dims, and waits. */
const RESTING: Record<Holds, number> = { candles: 0.35, lamp: 0.6, shine: 0.38, deep: 0.45, tide: 0.3 };
/** How many records go by when you drag across a view's height. */
const SLIDES = 2.6;
/** How each record's room looks when it is only being tried on. */
const TRIED = { water: 0.85, blinds: 1, sun: 0.12 };
/** Where a story is at a moment: eased from each change to the next. */
function told(story: [number, number][], at: number) {
  const next = story.findIndex(([when]) => when > at);
  if (next < 0) return story[story.length - 1]![1];
  if (next === 0) return story[0]![1];
  const [from, a] = story[next - 1]!;
  const [to, b] = story[next]!;
  return a + (b - a) * ease((at - from) / (to - from));
}
/** The widest frame: nearly the whole photograph, with a little left over to look around in. */
const fit = (wide: number) => Math.min((2 * TAKES.x * 0.88) / wide, 2 * TAKES.y * 0.88);

/** Which way to look, and how near to stand, to see the records on the wall. */
function facing(wide: number) {
  const to = lookAt(wide < 0.8);
  return {
    wantYaw: Math.atan((to.u - 0.5) * 2 * TAKES.x),
    wantPitch: Math.atan((0.5 - to.v) * 2 * TAKES.y),
    wantTight: clamp(Math.max(to.high * 2 * TAKES.y, (to.wide * 2 * TAKES.x) / wide) / fit(wide), 0.3, 1),
  };
}

function load(src: string) {
  const image = new Image();
  image.src = src;
  return image;
}

/** Where in the photograph a point of the canvas looks: the same sums as the shader's camera. */
function seenAt(box: DOMRect, x: number, y: number, { yaw, pitch, zoom }: { yaw: number; pitch: number; zoom: number }) {
  let dx = ((x - box.left - box.width / 2) / box.height) * zoom;
  let dy = (-(y - box.top - box.height / 2) / box.height) * zoom;
  let dz = 1;
  [dy, dz] = [dy * Math.cos(pitch) + dz * Math.sin(pitch), -dy * Math.sin(pitch) + dz * Math.cos(pitch)];
  [dx, dz] = [dx * Math.cos(yaw) + dz * Math.sin(yaw), -dx * Math.sin(yaw) + dz * Math.cos(yaw)];
  if (dz <= 0) return null;
  return { u: 0.5 + dx / dz / (2 * TAKES.x), v: 0.5 - dy / dz / (2 * TAKES.y) };
}
function thingAt(seen: { u: number; v: number } | null): Thing {
  if (!seen) return null;
  const { u, v } = seen;
  if (u > 0.28 && u < 0.5 && v > 0.42 && v < 0.56) return 'player';
  if (u > 0.275 && u < 0.545 && v > 0.63 && v < 0.76) return 'records';
  if (u > 0.713 && u < 0.772 && v > 0.675 && v < 0.765) return 'candles';
  if (Math.abs(u - FILM_AT.u) < FILM_AT.wide && Math.abs(v - FILM_AT.v) < FILM_AT.high) return 'film';
  return null;
}

/** Where a point of the photograph is on the canvas, in pixels: seenAt the other way round. */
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
  const [held, setHeld] = useState(false);
  /** The record on the platter, whether or not it is playing. */
  const [record, setRecord] = useState<Disc>(RECORDS[0]!);
  const platter = useRef(record);
  const [choosing, setChoosing] = useState(false);
  const shelf = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLElement>(null);
  /** For whoever draws the room: whether the records are up on the wall, the one it is trying on, and the one taken down. */
  const wall = useRef({ up: false, trying: null as Disc | null, taken: null as Disc | null, row: 0, narrow: false });
  const [over, setOver] = useState<Thing>(null);
  const [said, setSaid] = useState('');
  /** The mixing desk: whether it is open, where its faders stand, and whether the instruments are in yet. */
  const [mixing, setMixing] = useState(false);
  const [faders, setFaders] = useState<Faders>(() => plainFaders(RECORDS[0]!));
  const [ready, setReady] = useState<'no' | 'yes' | 'failed'>('no');
  const mixed = useRef(faders);
  const [volume, setVolume] = useState(0.7);
  const loud = useRef(0.7);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** The lettering under the film: what is playing, and how far in. */
  const label = useRef<HTMLDivElement>(null);
  /** How far through the record is, for that lettering. */
  const through = useRef(0);
  const playing = useRef<Turntable | null>(null);
  /** What whoever is here has touched, and how it is settling. */
  const feel = useRef(new Reactions());
  /** Everything heard: the room, the people in it, the record. It starts at your first press, since a browser allows nothing sooner. */
  const sound = useRef<Listening | null>(null);
  const wake = useCallback(() => {
    sound.current ??= new Listening(hall, roomFor(mixed.current), sharedRoomMix.now().cuts);
    sound.current.wake();
    return sound.current;
  }, []);
  /** Whether you have stepped up to the film. */
  const close = useRef(false);
  // Which way you are looking, in radians, and the drag that is turning your head.
  const look = useRef({ yaw: 0, pitch: 0, zoom: 0, wantYaw: 0, wantPitch: 0, wantTight: 1, drag: null as null | { x: number; y: number; far: number } });

  /** Lets the instruments be heard one by one from here on. Until they are in, the finished mix plays. */
  const takeApart = useCallback(() => {
    const song = playing.current;
    const { desk, seconds } = platter.current;
    if (!song || !desk) return;
    setReady(was => (was === 'yes' ? was : 'no'));
    song.takeApart(desk, seconds, Object.fromEntries(desk.channels.map(({ id }) => [id, loudness(mixed.current, id)]))).then(
      () => {
        if (playing.current !== song) return;
        // A fader may have moved while they were coming.
        for (const { id } of desk.channels) song.level(id, loudness(mixed.current, id));
        setReady('yes');
      },
      () => playing.current === song && setReady('failed'),
    );
  }, []);
  const mix = useCallback((next: Faders) => {
    mixed.current = next;
    setFaders(next);
    for (const { id } of platter.current.desk?.channels ?? []) playing.current?.level(id, loudness(next, id));
    sound.current?.shape(roomFor(next), sharedRoomMix.now().cuts);
    sound.current?.speakers.open(opened(next));
  }, []);

  const play = useCallback(() => {
    if (playing.current) return;
    const room = wake();
    const { src, gain } = platter.current;
    const song = (playing.current = room.turntable(src, gain, () => ended.current()));
    song.volume(loud.current);
    setOn(true);
    setHeld(false);
    const film = video.current;
    if (film) {
      if (film.getAttribute('src') !== platter.current.film.src) film.src = platter.current.film.src;
      film.currentTime = 0;
      void film.play().catch(() => {});
    }
    // The hall gives way only as the music begins, so there is never a silence between them.
    void song.load().then(() => {
      if (playing.current !== song) return;
      room.speakers.arrive(roomFor(mixed.current));
      room.speakers.open(opened(mixed.current));
      song.start();
      // A mix you had made is kept for the next time round.
      if (!isPlain(mixed.current)) takeApart();
      room.murmur.present(false);
      if (film) film.currentTime = 0;
    }).catch(() => playing.current === song && ended.current());
  }, [wake, takeApart]);
  const lift = useCallback(() => {
    if (!playing.current) return;
    playing.current.dispose();
    playing.current = null;
    video.current?.pause();
    setOn(false);
    setHeld(false);
    setMixing(false);
    setReady('no');
    sound.current?.murmur.present(true);
    if (close.current) {
      close.current = false;
      Object.assign(look.current, { wantYaw: 0, wantPitch: 0, wantTight: 1 });
    }
  }, []);

  /** Holds the record where it is, or lets it go on. The room stays as it was. */
  const hold = useCallback(() => {
    const song = playing.current;
    if (!song?.playing) return;
    const still = !song.held;
    song.hold(still);
    if (still) video.current?.pause();
    else void video.current?.play().catch(() => {});
    setHeld(still);
  }, []);
  /** Play, or pause: the one press everybody knows. */
  const toggle = useCallback(() => (playing.current ? hold : play)(), [hold, play]);

  /** When a record runs out the needle lifts by itself, and the room comes back. */
  const ended = useRef(lift);
  ended.current = lift;
  /** Puts a record on, taking off whatever was playing. The hall stays back in between. */
  const put = useCallback(
    (next: Disc) => {
      if (playing.current && platter.current === next) {
        if (playing.current.held) hold();
        return;
      }
      playing.current?.dispose();
      playing.current = null;
      video.current?.pause();
      through.current = 0;
      if (platter.current !== next) mix(plainFaders(next));
      setMixing(false);
      setReady('no');
      platter.current = next;
      setRecord(next);
      play();
    },
    [play, hold, mix],
  );

  /** Where you stand when you are not up close to anything. */
  const stand = useCallback(() => {
    close.current = false;
    Object.assign(look.current, { wantYaw: 0, wantPitch: 0, wantTight: 1 });
    // An upright phone can't take in the player and the film together, so while a record is on it turns to the film.
    const el = canvas.current;
    if (playing.current && el && el.clientWidth < el.clientHeight) {
      close.current = true;
      // Halfway between the angles of its two edges, so that a narrow screen shows as much of one as of the other.
      look.current.wantYaw = (Math.atan((FILM_AT.u - FILM_AT.wide - 0.5) * 2 * TAKES.x) + Math.atan((FILM_AT.u + FILM_AT.wide - 0.5) * 2 * TAKES.x)) / 2;
    }
  }, []);
  /** The records go up on the wall where the film is, and you step over to them; or they go, and you step back. */
  const choose = useCallback(
    (up: boolean) => {
      setChoosing(up);
      setMixing(false);
      setOver(null);
      Object.assign(wall.current, { up, trying: null, taken: null });
      if (up) wall.current.row = clamp(RECORDS.indexOf(platter.current) - 1, 0, LAST);
      const el = canvas.current;
      if (!up || !el) {
        stand();
        // The keys go back to the room, so that the space bar pauses.
        el?.closest('main')?.focus({ preventScroll: true });
        return;
      }
      close.current = false;
      Object.assign(look.current, facing(el.clientWidth / Math.max(1, el.clientHeight)));
    },
    [stand],
  );

  // The room's sound follows its mix, as it is set on the Sound Board or in its file.
  useEffect(() => {
    const leave = sharedRoomMix.subscribe(() => sound.current?.shape(roomFor(mixed.current), sharedRoomMix.now().cuts));
    return () => void leave();
  }, []);

  // The play and pause keys on a keyboard, headphones or a locked phone work too.
  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session) return;
    session.metadata = on ? new MediaMetadata({ title: record.title, artist: 'Patrick Morgan', artwork: [{ src: record.cover }] }) : null;
    session.playbackState = on ? (held ? 'paused' : 'playing') : 'none';
    const does: [MediaSessionAction, () => void][] = [['play', () => playing.current?.held && hold()], ['pause', () => playing.current && !playing.current.held && hold()], ['stop', lift]];
    for (const [action, act] of does) {
      try {
        session.setActionHandler(action, on ? act : null);
      } catch {
        // This browser doesn't have that key.
      }
    }
  }, [on, held, record, hold, lift]);

  useEffect(
    () => () => {
      playing.current?.dispose();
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

    const sleeves = new Sleeves(picture => scene.picture('uSleeves', 6, picture));

    let frame = 0;
    /** How far the sleeves are up, 0 to 1 in a second or so, and how far each is lifted. */
    let hung = 0;
    let row = 0;
    const lifted = RECORDS.map(() => 0);
    const plate = { x: 0, y: 0, w: 1, h: 1, on: 0 };
    let air = 1;
    let framed = 0;
    let lamps = 0;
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
    let film_ = RECORDS[0]!.film;
    let story = 0.5;
    let rest = 0;
    let passed = 0;
    let needle = GROOVES.parked;
    /** What each instrument holds up in the room, following its fader. */
    const up: Record<Holds, number> = { candles: 1, lamp: 1, shine: 1, deep: 1, tide: 1 };
    let tide = 0;
    let colour = 0;
    const middle = [1, 1, 1];
    let beam = 0;
    let turning = 0;
    let spin = 0;
    let liftUp = 0;
    let say = 0;
    let shownLine = -1;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      const song = playing.current;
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

      const going = !!song?.playing;
      const disc = platter.current;
      const film = video.current;
      const showing = going && film?.getAttribute('src') === disc.film.src && film.readyState >= 2;
      const at = going ? song!.time() : 0;
      if (going) through.current = Math.min(1, at / disc.seconds);
      // What the song asks of the room comes and goes over seconds, never with the beat.
      const asked = told(disc.story, at);
      // While you choose, the room tries on the record you are resting on.
      const { up: picking, trying: tried, taken } = wall.current;
      const worn = tried ?? (song ? disc : null);
      story += ((tried ? TRIED[tried.light] : asked) - story) * (1 - Math.exp(-dt * (going || tried ? 1.6 : 6)));
      const evening = worn?.light === 'sun' ? 1 - ease((story - 0.35) / 0.6) : 1;
      // Putting the record on takes the gallery's lights down; then the projector comes up. Lifting the needle undoes both.
      day += ((worn ? worn.day * evening : 1) - day) * (1 - Math.exp(-dt * (picking ? 2 : song ? 0.9 : 1.6)));
      beam += ((showing && !picking ? 1 : 0) - beam) * (1 - Math.exp(-dt * (showing && !picking ? 1.1 : 4)));
      const turns = picking ? 1.8 : 0.7;
      blinds += ((worn?.light === 'blinds' ? 1 : 0) - blinds) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      sun += ((worn?.light === 'sun' ? 1 : 0) - sun) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      water += ((worn?.light === 'water' ? 1 : 0) - water) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      disc.label.forEach((v, i) => (middle[i]! += (v - middle[i]!) * (1 - Math.exp(-dt * 3))));
      turning += ((song && !song.held ? 1 : 0) - turning) * (1 - Math.exp(-dt * 1.5));
      // Thirty-three and a third turns a minute.
      spin = (spin + dt * turning * ((2 * Math.PI * 100) / 3 / 60)) % (2 * Math.PI);

      if (showing && film) {
        film_ = disc.film;
        const to = Math.min(at, disc.seconds - 0.1);
        if (!film.seeking && Math.abs(film.currentTime - to) > 0.25) film.currentTime = to;
      }
      colour += ((film_.colour ? 1 : 0) - colour) * (showing ? 1 : 0);
      // Where the water is at its shallowest the lamp comes up a little with it.
      liftUp += ((water > 0.5 ? ease((story - 0.7) / 0.3) : 0) - liftUp) * (1 - Math.exp(-dt * 2));

      // Your head turns toward the screen when the film starts, and back when it stops. You can always look elsewhere.
      const wide = el.width / Math.max(1, el.height);
      const widest = fit(wide);
      // Turning a phone on its side hangs the records the other way, so you stand differently too.
      if (wall.current.up && Math.abs(wide - framed) > 0.01) Object.assign(l, facing(wide));
      framed = wide;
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
        // The button keeps its place on the wall as you look about, under the room's name.
        const from = placeOf(el, 0.5485, 0.5, l);
        const low = from.x < 12 || from.x > el.clientWidth - 170 || from.y < 60 || from.y > el.clientHeight - 60;
        label.current.toggleAttribute('data-low', low);
        label.current.style.transform = `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)`;
      }

      if (going) {
        // The music fills the room. It leans only slightly toward the speakers as you turn; nothing else is heard.
        const pan = clamp(Math.sin(SPEAKERS - l.yaw) * 1.2, -0.3, 0.3);
        song!.pan(pan);
      }

      const nowLine = going ? (disc.words ?? []).findIndex(line => at >= line.from && at < line.to) : -1;
      if (nowLine !== shownLine) {
        shownLine = nowLine;
        if (nowLine >= 0) write(disc.words![nowLine]!.lines);
        setSaid(nowLine >= 0 ? disc.words![nowLine]!.lines.join(' ') : '');
      }
      say += ((nowLine >= 0 ? 1 : 0) - say) * (1 - Math.exp(-dt * (calm ? 30 : 1.8)));

      if (showing && film && film.currentTime !== shown) {
        shown = film.currentTime;
        scene.picture('uFilm', 0, film);
      }
      const touched = feel.current;
      touched.settle(dt, calm);
      // How far through the record is shows in the room's light. It glides when you skip, and is gone while you choose.
      rest += ((going && !picking ? 1 : 0) - rest) * (1 - Math.exp(-dt * (going && !picking ? 1.6 : 7)));
      const parts = worn === disc && going ? disc.desk : undefined;
      // Each part of the room rises and rests with its instrument, and goes as far as its fader lets it.
      for (const { id, holds } of parts?.channels ?? []) {
        const there = present(parts!.presence[id], at);
        up[holds] += (reach(mixed.current, id) * (RESTING[holds] + (1 - RESTING[holds]) * there) - up[holds]) * (1 - Math.exp(-dt * 2.6));
      }
      if (!parts) for (const holds of Object.keys(up) as Holds[]) up[holds] += (1 - up[holds]) * (1 - Math.exp(-dt * 2.6));
      air += ((parts ? Math.min(1, reach(mixed.current, ROOM)) + 1.5 * opened(mixed.current) : 1) - air) * (1 - Math.exp(-dt * 2.6));

      hung = clamp(hung + (picking ? dt : -dt) * (calm ? 30 : 1.3), 0, 1);
      const narrow = wide < 0.8;
      wall.current.narrow = narrow;
      row = hung ? row + (wall.current.row - row) * (1 - Math.exp(-dt * (calm ? 30 : 9))) : wall.current.row;
      scene.set('uChoose', ease(hung));
      scene.set('uBeside', narrow ? 1 : 0);
      const seen = [0, 0, 0, 0];
      const here: number[] = [];
      const items = shelf.current?.firstElementChild?.children;
      RECORDS.forEach((one, i) => {
        lifted[i]! += ((picking && tried === one ? 1 : 0) - lifted[i]!) * (1 - Math.exp(-dt * (calm ? 30 : 7)));
        const from = fromMiddle(i, row);
        // It comes out of the dark at one end of the row and goes back into it at the other.
        const shows = ease((1.6 - Math.abs(from)) / 0.45);
        const item = items?.[i] as HTMLElement | undefined;
        item?.toggleAttribute('data-away', shows < 0.6);
        if (!shows || !hung) return;
        here.push(i);
        const slot = i % SLOTS;
        const hang = hangAt(from, narrow);
        seen[slot] = taken === one ? 0 : shows * ease((hung - (from + 1) * 0.13) / 0.7);
        scene.set(`uSleeve${slot}`, hang.u, hang.v, hang.half, lifted[i]!);
        scene.set(`uLabel${slot}`, ...one.label);
        if (!item) return;
        const a = placeOf(el, hang.u - hang.half / PHOTO, hang.v - hang.half, l);
        const b = placeOf(el, hang.u + hang.half / PHOTO, hang.v + hang.half, l);
        item.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`;
        item.style.setProperty('--size', `${(b.x - a.x).toFixed(1)}px`);
      });
      sleeves.hold(here);
      scene.set('uShown', seen[0]!, seen[1]!, seen[2]!, seen[3]!);
      shelf.current?.toggleAttribute('data-dark', day < 0.6);
      shelf.current?.toggleAttribute('data-narrow', narrow);
      // The desk's metal goes wherever the desk is. Put away all at once, its metal still takes a moment to go.
      const metal = desk.current?.firstElementChild;
      if (metal) {
        const box = metal.getBoundingClientRect();
        const more = el.height / el.clientHeight;
        Object.assign(plate, { x: box.left * more, y: el.height - box.bottom * more, w: box.width * more, h: box.height * more, on: Number(getComputedStyle(desk.current!).opacity) });
        if (parts && ++lamps % 6 === 0) for (const { id } of parts.channels) desk.current!.style.setProperty(`--live-${id}`, (present(parts.presence[id], at) * Math.min(1, reach(mixed.current, id))).toFixed(2));
      } else plate.on = Math.max(0, plate.on - dt * 5);
      scene.set('uDesk', plate.x, plate.y, plate.w, plate.h);
      scene.set('uDeskOn', plate.on);
      scene.set('uAir', air);
      scene.set('uDrift', up.tide);
      // With nothing to move it the water comes to rest where it is.
      tide += dt * up.tide * 1.15;
      scene.set('uShine', up.shine * up.shine);
      scene.set('uDeep', up.deep);
      scene.set('uTide', tide);
      scene.set('uStory', story);
      scene.set('uColour', colour);
      passed += (through.current - passed) * (1 - Math.exp(-dt * (calm ? 30 : 2)));
      const to = going ? GROOVES.first + (GROOVES.last - GROOVES.first) * through.current : GROOVES.parked;
      needle += (to - needle) * (1 - Math.exp(-dt * (calm ? 30 : 2.4)));
      scene.set('uThrough', passed);
      scene.set('uNeedle', needle);
      scene.set('uArm', armTo(needle));
      scene.set('uRest', rest);
      scene.set('uLit', touched.lit * up.candles);
      scene.set('uNeon', touched.neon(clock));
      scene.set('uMobile', touched.mobile.a, touched.mobile.b);
      scene.set('uWake', touched.wake.u, touched.wake.v);
      scene.set('uHand', touched.hand.u, touched.hand.v, touched.hand.here);
      touched.drops.forEach((drop, i) => scene.set(`uDrop${i}`, drop.u, drop.v, drop.age, drop.force));
      scene.set('uRes', el.width, el.height);
      scene.set('uLook', l.yaw, l.pitch);
      scene.set('uZoom', l.zoom);
      scene.set('uTime', clock);
      scene.set('uDay', day);
      scene.set('uBlinds', blinds);
      scene.set('uSun', sun);
      scene.set('uWater', water);
      scene.set('uTint', ...film_.tint);
      scene.set('uLabel', middle[0]!, middle[1]!, middle[2]!);
      scene.set('uThrow', beam * Math.min(1.15, up.lamp));
      scene.set('uLift', liftUp);
      scene.set('uSpin', spin);
      scene.set('uTurning', turning);
      scene.set('uSay', say);
      scene.set('uStill', calm ? 1 : 0);
      if (placed[0] && placed[1]) scene.draw();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      scene.dispose();
    };
  }, []);

  const at = (event: PointerEvent<HTMLCanvasElement>) => seenAt(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY, look.current);
  /** Which of the three rooms this is, for what there is to touch in it. */
  const light = () => (playing.current ? platter.current.light : null);
  const touch = (thing: Thing) => {
    if (thing === 'player') toggle();
    if (thing === 'candles') feel.current.snuff();
    if (thing === 'records') choose(true);
    if (thing === 'film' && playing.current) step(!close.current);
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
    if (l.drag && choosing && LAST) {
      const by = wall.current.narrow ? event.clientY - l.drag.y : event.clientX - l.drag.x;
      l.drag = { x: event.clientX, y: event.clientY, far: l.drag.far + Math.abs(by) };
      wall.current.row = clamp(wall.current.row - (by / box.height) * SLIDES, -0.3, LAST + 0.3);
    } else if (l.drag) {
      // Dragging turns your head: the room follows your hand. Nothing moves until you drag.
      const dx = event.clientX - l.drag.x;
      const dy = event.clientY - l.drag.y;
      l.drag = { x: event.clientX, y: event.clientY, far: l.drag.far + Math.abs(dx) + Math.abs(dy) };
      const reach = l.zoom / box.height;
      l.wantYaw -= dx * reach;
      l.wantPitch += dy * reach;
    }
    const seen = at(event);
    feel.current.brush(seen, light(), event.timeStamp);
    const thing = choosing ? null : thingAt(seen);
    setOver(thing === 'film' && !playing.current ? null : thing);
  };
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    const l = look.current;
    if (event.key === 'Escape') {
      if (choosing) choose(false);
      else if (close.current) step(false);
    }
    else if (event.key === ' ' && event.target === event.currentTarget) toggle();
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
        window.setTimeout(() => !playing.current && murmur.present(true), 150);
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
          feel.current.press(at(event), light());
          look.current.drag = { x: event.clientX, y: event.clientY, far: 0 };
        }}
        onPointerUp={event => {
          const drag = look.current.drag;
          look.current.drag = null;
          if (choosing) wall.current.row = clamp(Math.round(wall.current.row), 0, LAST);
          if (!drag || drag.far >= 8) return;
          if (choosing) choose(false);
          else touch(thingAt(at(event)));
        }}
        onPointerCancel={() => (look.current.drag = null)}
        onPointerLeave={() => feel.current.leave()}
        onWheel={event => !choosing && (look.current.wantTight = clamp(look.current.wantTight * Math.exp(event.deltaY * 0.0015), 0.3, 1))}
        role="img"
        aria-label={
          on
            ? record.room
            : 'A listening room in daylight: a wall-mounted record player with a shelf of records under it, oak slats behind them and wool acoustic panels on the walls, an olive tree, two beanbags on a Persian rug with a mug and an open notebook between them, floor cushions, candles and dried grasses in the corner, a tall window with a linen curtain. On the wall beside the player, in plain lettering: Unknown Arts Listening Room, Patrick Morgan.'
        }
      />
      <video ref={video} src={record.film.src} muted playsInline preload="auto" hidden />
      <p className={css.heard} aria-live="polite">
        {said}
      </p>
      {!choosing && !on && <WallLabel place={label} onChoose={() => choose(true)} />}
      {!choosing && on && (
        <Desk
          place={desk}
          record={record}
          open={mixing}
          faders={faders}
          ready={ready}
          onOpen={open => {
            setMixing(open);
            if (open) takeApart();
          }}
          onFaders={mix}
          held={held}
          through={through}
          volume={volume}
          onToggle={toggle}
          onStop={lift}
          onChoose={() => choose(true)}
          onSeek={to => playing.current?.seek(to * record.seconds)}
          onVolume={level => {
            loud.current = level;
            setVolume(level);
            playing.current?.volume(level);
          }}
        />
      )}
      {choosing && (
        <Shelf
          playing={on && !held ? record.id : null}
          first={record.id}
          onPick={put}
          place={shelf}
          row={wall}
          onTry={trying => (wall.current.trying = trying)}
          onTake={taken => (wall.current.taken = taken)}
          onClose={() => choose(false)}
          platter={() => {
            // Where the record goes when it is put on: the player's platter, as it will be on the screen once you step back.
            stand();
            const el = canvas.current;
            if (!el) return null;
            const zoom = fit(el.clientWidth / Math.max(1, el.clientHeight));
            return { ...placeOf(el, 0.36, 0.5233, { yaw: look.current.wantYaw, pitch: 0, zoom }), size: (0.053 * 2 * TAKES.y * el.clientHeight) / zoom };
          }}
        />
      )}
    </main>
  );
}
