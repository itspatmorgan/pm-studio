import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RECORDS } from '../_records';
import type { Disc, Holds } from '../_records/record';
import room from '../hosted-media/gallery/shown/day.webp';
import night from '../hosted-media/gallery/shown/night.webp';
import hall from '../hosted-media/found/gallery-murmur.m4a';
import { GALLERY } from '../_lib/galleryShader';
import { Listening } from '../_lib/listening';
import type { RoomMix } from '../_lib/roomMix';
import { sharedRoomMix } from '../_lib/sharedRoomMix';
import { Desk } from './Desk';
import { Shelf } from './Shelf';
import { WallLabel } from './WallLabel';
import { Insert } from './Insert';
import { Foot } from './Strip';
import { holding, isPlain, loudness, plainFaders, roomed, type Faders } from '../_lib/automation';
import { stage, still, type Stage } from '../_lib/gl';
import { BY, painted, Turning } from '../_lib/place';
import { projectorist } from '../_lib/projector';
import { reachOf, widestAt } from '../_lib/bounds';
import { billed, FACES, signwriter, spoken } from '../_lib/titles';
import { across, flown, fromShelf, peeking, toShelf, PLATTER, type Flight, type Place } from '../_lib/flight';
import { LAST, LEDGE_AT, PHOTO, SLOTS, Sleeves, fromMiddle, hangAt, lookAt } from '../_lib/sleeves';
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
type Thing = 'player' | 'records' | 'film' | 'candles' | 'notebook' | null;
/** The film on the wall, in the photograph: its middle and half its size. The shader has the same numbers. */
const FILM_AT = { u: 0.655, v: 0.42, wide: 0.1228, high: 0.164 };
/** The middle of the room's name on the wall, across the photograph. */
const NAME_AT = 0.64;
/** The room's own sound, with as much of it round the record as the desk asks for. */
function roomFor(faders: Faders): RoomMix {
  const { mix } = sharedRoomMix.now();
  const { near } = roomed(faders);
  return near === 1 ? mix : { ...mix, 'music.reverb': mix['music.reverb'] * near };
}
const HELD = ['candles', 'lamp', 'shine', 'deep', 'tide', 'neon', 'street', 'rain', 'sun', 'mobile', 'leaves'] as const satisfies readonly Holds[];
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
/** How long the needle takes to come down once the record is on, in seconds. The music starts when it is there. */
const LOWERS = 0.8;
/** How many records go by when you drag across a view's height. */
const SLIDES = 2.6;
/** The widest frame: nearly the whole photograph, with a little left over to look around in. */
const fit = (wide: number) => Math.min((2 * TAKES.x * 0.88) / wide, 2 * TAKES.y * 0.88);

/** Which way you face before a record is on. An upright phone can't take in the player and the name on the wall together, so it opens on the name. */
const rests = (el: HTMLCanvasElement | null) => (el && el.clientWidth < el.clientHeight ? Math.atan((NAME_AT - 0.5) * 2 * TAKES.x) : 0);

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
  if (u > 0.388 && u < 0.448 && v > 0.835 && v < 0.89) return 'notebook';
  if (u > 0.713 && u < 0.772 && v > 0.675 && v < 0.765) return 'candles';
  if (Math.abs(u - FILM_AT.u) < FILM_AT.wide && Math.abs(v - FILM_AT.v) < FILM_AT.high) return 'film';
  return null;
}

/** Where along the row the wall opens, with this record last on the player. */
const opensAt = (last: Disc) => clamp(RECORDS.indexOf(last) - 1, 0, LAST);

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
export function Gallery({ howItWasMade, sources }: { howItWasMade: string; sources: string }) {
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState(false);
  /** The record on the platter, whether or not it is playing. */
  const [record, setRecord] = useState<Disc>(RECORDS[0]!);
  const platter = useRef(record);
  const [choosing, setChoosing] = useState(false);
  /** The insert is in your hands: the note, and what the room is made of. */
  const [reading, setReading] = useState(false);
  /** The buttons' place on the wall is out of view, so they are at the foot of the view instead. */
  const [low, setLow] = useState(false);
  /** The button on the wall has been pressed and is on its way out. */
  const [parting, setParting] = useState(false);
  /** A hand is on the button on the wall: the lights start to go down, as they will for a record. */
  const reached = useRef(false);
  const shelf = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLElement>(null);
  /** For whoever draws the room: whether the records are up on the wall, the one it is trying on, and the one taken down. */
  const wall = useRef({ up: false, trying: null as Disc | null, taken: null as Disc | null, turning: null as Disc | null, row: 0, narrow: false });
  const [over, setOver] = useState<Thing>(null);
  /** The room can be seen. Until then there is nothing at all: no button on its own in the dark. */
  const [arrived, setArrived] = useState(false);
  /** The place a record takes the room to, by record. It is asked for when you rest on its sleeve, so that it is only ever as much as one record needs. */
  const places = useRef(new Map<Disc, Promise<HTMLCanvasElement | null>>());
  const placeFor = useCallback((disc: Disc) => {
    if (!disc.place) return null;
    // Without it the record still plays, in the room as it is.
    if (!places.current.has(disc)) places.current.set(disc, painted(disc.place).catch(() => null));
    return places.current.get(disc)!;
  }, []);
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
  /** The record lying on the platter, any on its way there or back to the shelf, and whether the needle may come down. */
  const deck = useRef({ aboard: null as Disc | null, on: null as Flight | null, off: null as Flight | null, down: false });
  /** How far each sleeve on the wall is lifted, as it is drawn. */
  const lifted = useRef(RECORDS.map(() => 0));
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
  const look = useRef({ yaw: 0, pitch: 0, zoom: 0, wantYaw: 0, wantPitch: 0, wantTight: 1, set: 0, drag: null as null | { x: number; y: number; far: number } });

  /** Lets the instruments be heard one by one from here on. Until they are in, the finished mix plays. */
  const takeApart = useCallback(() => {
    const song = playing.current;
    const { desk } = platter.current;
    if (!song) return;
    setReady(was => (was === 'yes' ? was : 'no'));
    song.takeApart(desk, Object.fromEntries(desk.channels.map(({ id }) => [id, loudness(mixed.current, id)]))).then(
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
    for (const { id } of platter.current.desk.channels) playing.current?.level(id, loudness(next, id));
    sound.current?.shape(roomFor(next), sharedRoomMix.now().cuts);
    sound.current?.speakers.open(roomed(next));
  }, []);

  /** Where you stand when you are not up close to anything. */
  const stand = useCallback(() => {
    close.current = false;
    Object.assign(look.current, { wantYaw: playing.current ? 0 : rests(canvas.current), wantPitch: 0, wantTight: 1 });
    // An upright phone can't take in the player and the film together, so while a record is on it turns to the film.
    const el = canvas.current;
    if (playing.current && el && el.clientWidth < el.clientHeight) {
      // Until the needle is down it watches the record go on.
      if (!deck.current.down) {
        look.current.wantYaw = Math.atan((PLATTER.u - 0.5) * 2 * TAKES.x);
        return;
      }
      close.current = true;
      // Halfway between the angles of its two edges, so that a narrow screen shows as much of one as of the other.
      look.current.wantYaw = (Math.atan((FILM_AT.u - FILM_AT.wide - 0.5) * 2 * TAKES.x) + Math.atan((FILM_AT.u + FILM_AT.wide - 0.5) * 2 * TAKES.x)) / 2;
    }
  }, []);
  /** Puts the record on the platter, taking off any other, and says in how many seconds it will be there. */
  const carry = useCallback((disc: Disc, from: { place: Place; edge: number | null } | null) => {
    const d = deck.current;
    d.down = false;
    if (d.aboard === disc) return 0;
    if (still()) {
      Object.assign(d, { aboard: disc, on: null, off: null });
      return 0;
    }
    if (d.on) {
      // One was still on its way. It turns round and goes back where it came from.
      const gone = Math.min(1, (performance.now() - d.on.began) / 1000 / d.on.takes);
      d.off = { ...d.on, off: true, began: performance.now() - (1 - gone) * d.on.takes * 1000 };
    } else if (d.aboard) d.off = toShelf(d.aboard);
    d.aboard = null;
    const flight = (d.on = from ? across(disc, from.place, from.edge) : fromShelf(disc));
    window.setTimeout(() => d.on === flight && Object.assign(d, { aboard: disc, on: null }), flight.takes * 1000);
    return flight.takes;
  }, []);

  const play = useCallback((from: { place: Place; edge: number | null } | null = null) => {
    if (playing.current) return;
    const room = wake();
    const disc = platter.current;
    const song = (playing.current = room.turntable(disc.src, disc.gain, disc.seconds, {
      ended: () => ended.current(),
      // The hall starts to come back under the last few seconds, so the end is a crossing and not a gap.
      nearing: near => playing.current === song && room.murmur.present(near),
    }));
    song.volume(loud.current);
    setOn(true);
    setHeld(false);
    const film = video.current;
    if (film) {
      if (film.getAttribute('src') !== disc.film.src) film.src = disc.film.src;
      film.currentTime = 0;
      void film.play().catch(() => {});
    }
    // The hall hushes as the record goes over. Then the needle comes down, and only then is there music.
    room.murmur.present(false);
    const lands = carry(disc, from) * 1000;
    window.setTimeout(() => playing.current === song && (deck.current.down = true), lands);
    // On a slow line the needle waits for the room this record is played in, and then for no longer than it has to.
    const built = placeFor(disc);
    void Promise.all([song.load(), built, new Promise(go => window.setTimeout(go, lands + LOWERS * 1000))])
      .then(async () => {
        if (playing.current !== song) return;
        room.speakers.arrive(roomFor(mixed.current));
        room.speakers.open(roomed(mixed.current));
        // A mix you had made is kept for the next time round.
        if (!isPlain(mixed.current)) takeApart();
        await song.start();
        if (film) film.currentTime = 0;
        const el = canvas.current;
        if (playing.current === song && !wall.current.up && el && el.clientWidth < el.clientHeight) stand();
      })
      .catch(() => playing.current === song && ended.current());
  }, [wake, takeApart, carry, stand, placeFor]);
  const lift = useCallback(() => {
    if (!playing.current) return;
    playing.current.dispose();
    playing.current = null;
    deck.current.down = false;
    video.current?.pause();
    setOn(false);
    setHeld(false);
    setMixing(false);
    setReady('no');
    sound.current?.murmur.present(true);
    if (close.current) {
      close.current = false;
      Object.assign(look.current, { wantYaw: rests(canvas.current), wantPitch: 0, wantTight: 1 });
    }
  }, []);

  /** Holds the record where it is, or lets it go on. The room stays as it was. */
  const hold = useCallback(() => {
    const song = playing.current;
    if (!song) return;
    // The needle isn't down yet, so there is nothing to hold: it just doesn't come down.
    if (!song.playing) return lift();
    const still = !song.held;
    song.hold(still);
    if (still) video.current?.pause();
    else void video.current?.play().catch(() => {});
    setHeld(still);
  }, [lift]);
  /** Play, or pause: the one press everybody knows. */
  const toggle = useCallback(() => (playing.current ? hold() : play()), [hold, play]);

  /** When a record runs out the needle lifts by itself, and the room comes back. */
  const ended = useRef(lift);
  ended.current = lift;
  /** Puts a record on, taking off whatever was playing. The hall stays back in between. `from` is where it is in the room now. */
  const put = useCallback(
    (next: Disc, from: { place: Place; edge: number | null } | null) => {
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
      play(from);
    },
    [play, hold, mix],
  );

  /** The records go up on the wall where the film is, and you step over to them; or they go, and you step back. */
  const choose = useCallback(
    (up: boolean) => {
      setChoosing(up);
      setMixing(false);
      setOver(null);
      reached.current = false;
      look.current.set = performance.now();
      Object.assign(wall.current, { up, trying: null, taken: null, turning: null });
      if (up) {
        wall.current.row = opensAt(platter.current);
      }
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

  /** The button's record goes back under it, and then the button goes with the lettering. */
  const leave = () => {
    choose(true);
    if (still()) return;
    setParting(true);
    window.setTimeout(() => setParting(false), 500);
  };
  /** Whether you are getting about by the Tab key. */
  const keyed = useRef(false);
  const read = (open: boolean) => {
    setReading(open);
    setMixing(false);
    setOver(null);
    // Back to what opened it, once that is there again: on the wall, or at the foot of the view.
    if (!open)
      window.setTimeout(() => {
        const main = canvas.current?.closest('main');
        const about = [...(main?.querySelectorAll<HTMLElement>('[data-about]') ?? [])].find(el => el.checkVisibility({ visibilityProperty: true }));
        // It says where the keys are only to someone using them.
        if (about && !keyed.current) {
          about.dataset.quiet = '';
          about.addEventListener('blur', () => delete about.dataset.quiet, { once: true });
        }
        (about ?? main)?.focus({ preventScroll: true });
      }, 60);
  };

  // The room's sound follows its mix, as it is set on Sound Design or in its file.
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
    if (!el || !scene) return setArrived(true);
    const calm = still();
    look.current.yaw = look.current.wantYaw = rests(el);
    const first = [load(room), load(night)];
    const placed = [false, false];
    /** The place the shader has the pictures of, and how far the room has turned into it. */
    let hungFor: Disc | null = null;
    let ringing = false;
    let asked: Disc | null = null;
    let sheeted: HTMLCanvasElement | null = null;
    const change = new Turning();
    let opened = false;
    // Without its pictures there is still something to press.
    for (const photo of first) photo.onerror = () => setArrived(true);
    // What is lettered on the film is drawn here and handed to the projector, so it is part of the film on the wall.
    const signs = signwriter();
    const lettered = () => scene.picture('uWords', 3, signs.frame);
    signs.words([]);
    lettered();
    for (const face of FACES) void document.fonts.load(face).catch(() => {});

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
    const swung = RECORDS.map(() => 0);
    const plate = { x: 0, y: 0, w: 1, h: 1, on: 0 };
    /** Which strip the metal is under, and where it was when it changed from another. */
    let under: Element | null = null;
    let wasLow = false;
    /** The button's record: how far out from under it, how far round, and where in the photograph the button's lower edge is. */
    let peek = 0;
    let sign: Place | null = null;
    let cut = { x: 0, y: 0, w: 1, h: 1, at: -Infinity };
    let air = 1;
    let sky = 1;
    let framed = 0;
    let last = performance.now();
    let clock = 0;
    let before = last;
    let eased = last;
    let pace = 16;
    let sharp = 1.5;
    let trying = true;
    let was = 100;
    let shown = -1;
    const inStep = projectorist();
    let day = 1;
    let blinds = 0;
    let sun = 0;
    let water = 0;
    let film_ = RECORDS[0]!.film;
    let rest = 0;
    let needle = GROOVES.parked;
    /** How much of each part of the room its fader is holding up. Nothing else changes the room while a record plays. */
    const up = Object.fromEntries(HELD.map(holds => [holds, 1])) as Record<Holds, number>;
    // How far each thing that moves has got. With its fader down it comes to rest where it is.
    const gone = { tide: 0, rain: 0, mobile: 0, leaves: 0 };
    let colour = 0;
    let beam = 0;
    let turning = 0;
    let spin = 0;
    let say = 0;
    let shownSign: unknown = null;
    let beneath = 0;
    let dark = 0;

    const draw = (now: number) => {
      // The first frame can be stamped before the room was ready, and time must not run backwards: that hangs the records.
      const dt = clamp((now - last) / 1000, 0, 0.05);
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
      first.forEach((photo, i) => {
        if (placed[i] || !photo.complete || !photo.naturalWidth) return;
        scene.picture(['uRoom', 'uNight'][i]!, [1, 2][i]!, photo);
        placed[i] = true;
      });

      const going = !!song?.playing;
      const disc = platter.current;
      const film = video.current;
      const showing = going && film?.getAttribute('src') === disc.film.src && (film.readyState >= 2 || film.seeking);
      const at = going ? song!.time() : 0;
      if (going) through.current = Math.min(1, at / disc.seconds);
      const rings = going && disc.lingers !== undefined && at > disc.lingers;
      if (rings !== ringing) sound.current?.speakers.linger((ringing = rings));
      // While you choose, the room tries on the record you are resting on.
      const { up: picking, trying: tried, taken } = wall.current;
      const worn = tried ?? (song ? disc : null);
      // The building only goes where the record that is playing takes it: trying one on is a change of light.
      if (song && disc.place && asked !== disc) {
        asked = disc;
        void placeFor(disc)!.then(sheet => asked === disc && (sheeted = sheet));
      }
      // One place is only changed for another while the room is all its own.
      if (sheeted && change.back) {
        scene.picture('uPlace', 7, sheeted);
        scene.set('uBy', BY[disc.place!.by]);
        hungFor = disc;
        sheeted = null;
      }
      change.follow(song && deck.current.down && hungFor === disc && worn === disc ? disc : null, going ? at : null, dt);
      scene.set('uFlood', change.tide);
      scene.set('uTurned', change.walls);
      scene.set('uCaught', change.neon);
      scene.set('uDusk', change.dusk, change.rides, change.fireworks);
      // With less movement asked for, nobody comes and the film plays on.
      scene.set('uPasses', change.car, calm ? 0 : change.lights, change.who, calm ? 1 : change.power);
      // The sun takes the daylight down with it.
      const evening = worn?.light === 'sun' ? 0.3 + 0.7 * Math.min(1.25, up.sun) : 1;
      // Putting the record on takes the gallery's lights down; then the projector comes up. Lifting the needle undoes both.
      day += ((worn ? worn.day * evening * (1 - change.dusk) : change.walls > 0.4 ? 0.15 : reached.current && !picking ? 0.62 : 1) - day) * (1 - Math.exp(-dt * (picking ? 2 : disc.place?.by === 'headlights' && song ? 2.2 : song ? 0.9 : 1.6)));
      beam += ((showing && !picking ? 1 : 0) - beam) * (1 - Math.exp(-dt * (picking ? 4 : showing ? 1.1 : 1.3)));
      const turns = picking ? 1.8 : 0.7;
      blinds += ((worn?.light === 'blinds' ? 1 : 0) - blinds) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      sun += ((worn?.light === 'sun' ? 1 : 0) - sun) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      water += ((worn?.light === 'water' ? 1 : 0) - water) * (1 - Math.exp(-dt * (calm ? 30 : turns)));
      const d = deck.current;
      turning += ((song && d.down && !song.held ? 1 : 0) - turning) * (1 - Math.exp(-dt * 1.5));
      // Thirty-three and a third turns a minute.
      spin = (spin + dt * turning * ((2 * Math.PI * 100) / 3 / 60)) % (2 * Math.PI);

      if (showing && film) {
        film_ = disc.film;
        inStep(film, Math.min(at, (film.duration || disc.seconds) - 0.1), !!song?.held, now);
      }
      colour += ((film_.colour ? 1 : 0) - colour) * (showing ? 1 : 0);
      // Your head turns toward the screen when the film starts, and back when it stops. You can always look elsewhere.
      const wide = el.width / Math.max(1, el.height);
      const widest = fit(wide);
      // Turning a phone on its side hangs the records the other way, so you stand differently too.
      if (wall.current.up && Math.abs(wide - framed) > 0.01) Object.assign(l, facing(wide));
      framed = wide;
      // You can turn as far as the photograph goes. Closer in, there is more to look round at.
      const tight = widest * l.wantTight;
      const most = reachOf(TAKES, wide, tight);
      l.wantYaw = clamp(l.wantYaw, -most.yaw, most.yaw);
      l.wantPitch = clamp(l.wantPitch, -most.pitch, most.pitch);
      // The camera moves slowly, and when left alone it breathes a little, as a held camera does.
      // While a record is setting off from the wall it moves off with it, and not before.
      const setting = d.on ? ease((now - d.on.began) / 900) : ease((now - l.set) / 450);
      const turn = 1 - Math.exp(-dt * (calm ? 30 : l.drag ? 9 : 1.6 * setting));
      const sway = calm || l.drag ? 0 : 1;
      l.yaw += (l.wantYaw + sway * Math.sin(clock * 0.13) * 0.005 - l.yaw) * turn;
      l.pitch += (l.wantPitch + sway * Math.sin(clock * 0.1 + 2) * 0.003 - l.pitch) * turn;
      l.zoom = l.zoom ? l.zoom + (tight - l.zoom) * turn : tight;
      // Wherever that has got to, nothing past the edge of the photograph is ever in view.
      l.zoom = widestAt(TAKES, wide, l.yaw, l.pitch, l.zoom);

      if (label.current) {
        // The button keeps its place on the wall as you look about, under the room's name.
        const from = placeOf(el, 0.5485, 0.5, l);
        // Nearer, it is larger, as the lettering is.
        const near = widest / l.zoom;
        const low = from.x < 12 || from.x > el.clientWidth - 195 * near || from.y < 60 || from.y > el.clientHeight - 60 - 50 * near;
        // On its way out it stays where it was: on the wall, or along the bottom.
        if (!label.current.hasAttribute('data-parting')) {
          label.current.toggleAttribute('data-low', low);
          if (low !== wasLow) setLow((wasLow = low));
          const { offsetWidth: w, offsetHeight: h } = label.current.firstElementChild as HTMLElement;
          const frame = el.getBoundingClientRect();
          const at = low ? null : seenAt(frame, frame.left + from.x + (w * near) / 2, frame.top + from.y + h * near, l);
          sign = at && { ...at, r: ((w * near * 0.43) / el.clientHeight) * (l.zoom / (2 * TAKES.y)) };
        }
        label.current.style.transform = `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px) scale(${near.toFixed(4)})`;
      }

      if (going) {
        // The music fills the room. It leans only slightly toward the speakers as you turn; nothing else is heard.
        const pan = clamp(Math.sin(SPEAKERS - l.yaw) * 1.2, -0.3, 0.3);
        song!.pan(pan);
      }

      // Its title, the words of the song, The End, the credits: one at a time.
      const bill = going ? billed(disc, at) : null;
      const line = going && !bill?.card ? (disc.words?.find(({ from, to }) => at >= from && at < to) ?? null) : null;
      const lettering = bill?.card ?? line;
      if (lettering !== shownSign) {
        shownSign = lettering;
        if (bill?.card) signs.card(disc, bill.card);
        else if (line) signs.words(line.lines);
        if (lettering) lettered();
        setSaid(bill?.card ? spoken(disc, bill.card) : line ? line.lines.join(' ') : '');
      }
      if (bill?.card) say = bill.show;
      else say += ((line ? 1 : 0) - say) * (1 - Math.exp(-dt * (calm ? 30 : 1.8)));
      if (bill) dark = bill.dark;
      beneath += ((line ? 1 : 0) - beneath) * (1 - Math.exp(-dt * (calm ? 30 : 1.8)));

      if (showing && film && film.readyState >= 2 && film.currentTime !== shown) {
        shown = film.currentTime;
        scene.picture('uFilm', 0, film);
      }
      const touched = feel.current;
      touched.settle(dt, calm);
      // What has been played shows in the record's grooves. It is gone while you choose.
      rest += ((going && !picking ? 1 : 0) - rest) * (1 - Math.exp(-dt * (going && !picking ? 1.6 : 7)));
      // Each part of the room is held up by a fader, whether the song is moving it or you are.
      const follow = 1 - Math.exp(-dt * 4);
      const conducted = worn === disc && going;
      for (const holds of HELD) {
        const channel = conducted && disc.desk.channels.find(one => one.holds === holds);
        up[holds] += ((channel ? holding(disc, mixed.current, channel.id, at) : 1) - up[holds]) * follow;
      }
      const { near, far } = roomed(mixed.current);
      air += ((conducted ? near + 1.5 * far : 1) - air) * follow;
      // How far the skylight is open: 1 as it is, 0 shut, 2 wide.
      sky += ((conducted ? near + far : 1) - sky) * follow;

      // The sleeves stay up until the record is clear of its own.
      const leaving = d.on && now - d.on.began < 700;
      hung = clamp(hung + (picking ? dt : leaving ? 0 : -dt) * (calm ? 30 : 1.3), 0, 1);
      const narrow = wide < 0.8;
      wall.current.narrow = narrow;
      row = hung ? row + (wall.current.row - row) * (1 - Math.exp(-dt * (calm ? 30 : 9))) : wall.current.row;
      scene.set('uChoose', ease(hung));
      scene.set('uBeside', narrow ? 1 : 0);
      scene.set('uLedge', LEDGE_AT.u, LEDGE_AT.v, LEDGE_AT.half, LEDGE_AT.long);
      const seen = [0, 0, 0, 0];
      const swing = [0, 0, 0, 0];
      const full = [1, 1, 1, 1];
      const here: number[] = [];
      const items = shelf.current?.firstElementChild?.children;
      RECORDS.forEach((one, i) => {
        lifted.current[i]! += ((picking && tried === one ? 1 : 0) - lifted.current[i]!) * (1 - Math.exp(-dt * (calm ? 30 : 7)));
        swung[i]! += ((picking && wall.current.turning === one ? 1 : 0) - swung[i]!) * (1 - Math.exp(-dt * (calm ? 30 : 8)));
        const from = fromMiddle(i, row);
        // It comes out of the dark at one end of the row and goes back into it at the other.
        const shows = ease((1.6 - Math.abs(from)) / 0.45);
        const item = items?.[i] as HTMLElement | undefined;
        item?.toggleAttribute('data-away', shows < 0.6);
        if (!shows || !hung) return;
        here.push(i);
        const slot = i % SLOTS;
        const hang = hangAt(from, narrow);
        seen[slot] = taken === one ? 0 : shows * ease((hung - 0.14 - (from + 1) * 0.12) / 0.6);
        scene.set(`uSleeve${slot}`, hang.u, hang.v, hang.half, lifted.current[i]!);
        swing[slot] = swung[i]!;
        full[slot] = d.aboard === one || d.on?.disc === one ? 0 : 1;
        scene.set(`uLabel${slot}`, ...one.label);
        if (!item) return;
        const a = placeOf(el, hang.u - hang.half / PHOTO, hang.v - hang.half, l);
        const b = placeOf(el, hang.u + hang.half / PHOTO, hang.v + hang.half, l);
        item.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`;
        item.style.setProperty('--size', `${(b.x - a.x).toFixed(1)}px`);
      });
      sleeves.hold(here);
      scene.set('uShown', seen[0]!, seen[1]!, seen[2]!, seen[3]!);
      scene.set('uSwing', swing[0]!, swing[1]!, swing[2]!, swing[3]!);
      scene.set('uFull', full[0]!, full[1]!, full[2]!, full[3]!);
      [d.on, d.off].forEach((flight, i) => {
        const is = flight && flown(flight, now);
        if (!is || (is.done && flight.off)) {
          scene.set(`uFlight${i}`, 0, 9, 0);
          if (is) d.off = null;
          return;
        }
        scene.set(`uFly${i}`, is.u, is.v, is.r, is.lift);
        scene.set(`uFlight${i}`, is.turn, is.edge, 1);
        scene.set(`uFlyInk${i}`, ...flight.disc.label);
      });
      // The button's record has the second place while nothing is on its way off the player. Its edge is out from under
      // the button while your hand is there, and it is back before the button goes.
      const wanted = !d.off && reached.current && !picking ? 1 : 0;
      peek = calm ? wanted : peek + (wanted - peek) * (1 - Math.exp(-dt * (picking ? 24 : 9)));
      const out = !d.off && peek > 0.004 ? sign : null;
      if (out) {
        const is = peeking(out.u, out.v, out.r, peek);
        scene.set('uFly1', is.u, is.v, is.r, 0.25);
        scene.set('uFlight1', 0.6 * peek, -(out.v - 0.002), 1);
        scene.set('uFlyInk1', ...platter.current.label);
      }
      scene.set('uBehind', out ? 1 : 0);
      scene.set('uAboard', d.aboard ? 1 : 0);
      shelf.current?.toggleAttribute('data-dark', day < 0.6);
      shelf.current?.toggleAttribute('data-narrow', narrow);
      // The desk's metal goes wherever the desk is. Put away all at once, its metal still takes a moment to go.
      const metal = desk.current?.firstElementChild;
      if (metal) {
        const box = metal.getBoundingClientRect();
        const more = el.height / el.clientHeight;
        if (metal !== under) cut = { ...plate, at: plate.on > 0.3 && !calm ? now : -Infinity };
        under = metal;
        const is = { x: box.left * more, y: el.height - box.bottom * more, w: box.width * more, h: box.height * more };
        // It is one piece of metal: from one set of controls to the next it draws in or out, and doesn't jump.
        const k = ease((now - cut.at) / 380);
        for (const side of ['x', 'y', 'w', 'h'] as const) plate[side] = cut[side] + (is[side] - cut[side]) * k;
        plate.on = Math.min(Number(getComputedStyle(desk.current!).opacity), plate.on + dt * 4);
      } else plate.on = Math.max(0, plate.on - dt * 5);
      scene.set('uDesk', plate.x, plate.y, plate.w, plate.h);
      scene.set('uDeskOn', plate.on);
      scene.set('uAir', air);
      scene.set('uSky', sky);
      scene.set('uDrift', up.tide);
      gone.tide += dt * up.tide ** 2 * 1.2;
      gone.rain += dt * up.rain;
      gone.leaves += dt * up.leaves ** 2;
      // It hangs nearly still while the synths rest, and swings round when they are pushed.
      gone.mobile += dt * up.mobile ** 4 * 1.3;
      scene.set('uShine', up.shine ** (up.shine > 1 ? 3.5 : 2));
      scene.set('uDeep', up.deep);
      scene.set('uTide', gone.tide);
      scene.set('uGlow', up.neon);
      scene.set('uStreet', up.street);
      scene.set('uRain', up.rain, gone.rain);
      scene.set('uSunUp', up.sun);
      scene.set('uHung', up.mobile, gone.mobile);
      scene.set('uLeaves', up.leaves, gone.leaves);
      scene.set('uColour', colour);
      const to = (going || (song && d.down)) ? GROOVES.first + (GROOVES.last - GROOVES.first) * through.current : GROOVES.parked;
      needle += (to - needle) * (1 - Math.exp(-dt * (calm ? 30 : 3)));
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
      scene.set('uLabel', ...(d.aboard ?? disc).label);
      scene.set('uThrow', (calm ? 1 : change.projector) * beam * up.lamp ** (up.lamp > 1 ? 1.2 : 0.6));
      scene.set('uSpin', spin);
      scene.set('uTurning', turning);
      scene.set('uSay', say);
      scene.set('uUnder', beneath);
      scene.set('uDark', dark);
      scene.set('uStill', calm ? 1 : 0);
      if (placed[0] && placed[1]) {
        scene.draw();
        if (!opened) setArrived((opened = true));
      }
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
    if (thing === 'notebook') read(true);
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
        : { wantYaw: rests(el), wantPitch: 0, wantTight: 1 },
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
      onKeyDownCapture={event => event.key === 'Tab' && (keyed.current = true)}
      onPointerDownCapture={() => {
        keyed.current = false;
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
        className={`${css.canvas} ${arrived ? css.arrives : css.away} ${over ? css.hand : css.grab}`}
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
      <video ref={video} crossOrigin="anonymous" src={record.film.src} muted playsInline preload={on ? 'auto' : 'none'} hidden />
      <p className={css.heard} aria-live="polite">
        {said}
      </p>
      {arrived && (parting || (!choosing && !on)) && <WallLabel place={label} parting={parting} onChoose={leave} onAbout={() => read(true)} onNear={near => (reached.current = near && !parting)} />}
      {arrived && low && !choosing && !on && !reading && <Foot onChoose={() => choose(true)} onOpen={() => read(true)} />}
      {reading && <Insert howItWasMade={howItWasMade} sources={sources} onClose={() => read(false)} />}
      {!choosing && on && !reading && (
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
          onAbout={() => read(true)}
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
          onPick={(disc, box) => {
            const el = canvas.current!;
            const frame = el.getBoundingClientRect();
            const l = look.current;
            if (box) {
              // Out of your hands: from where it is on the screen.
              const at = seenAt(frame, box.left + box.width / 2, box.top + box.height / 2, l);
              put(disc, at && { place: { ...at, r: ((box.height / 2 / el.clientHeight) * l.zoom) / (2 * TAKES.y) }, edge: null });
              return;
            }
            // Out of the top of its sleeve, from as far as it is showing already.
            const i = RECORDS.indexOf(disc);
            const { u, v, half } = hangAt(fromMiddle(i, wall.current.row), wall.current.narrow);
            const up = lifted.current[i]!;
            const grown = half * (1 + 0.035 * up);
            const middle = v - half * 0.07 * up;
            put(disc, { place: { u, v: middle - 0.3 * up * grown, r: 0.96 * grown }, edge: middle - grown });
          }}
          place={shelf}
          strip={desk}
          row={wall}
          onTry={trying => {
            wall.current.trying = trying;
            if (trying) void placeFor(trying);
          }}
          onSwing={turning => (wall.current.turning = turning)}
          onTake={taken => (wall.current.taken = taken)}
          onClose={() => choose(false)}
        />
      )}
    </main>
  );
}
