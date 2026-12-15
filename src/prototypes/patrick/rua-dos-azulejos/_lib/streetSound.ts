import morning from '../hosted-media/sounds/morning.m4a';
import evening from '../hosted-media/sounds/evening.m4a';
import quarter from '../hosted-media/sounds/quarter.m4a';
import hour from '../hosted-media/sounds/hour.m4a';
import tram from '../hosted-media/sounds/tram.m4a';
import flute from '../hosted-media/sounds/flute.m4a';
import bird1 from '../hosted-media/sounds/bird-1.m4a';
import bird2 from '../hosted-media/sounds/bird-2.m4a';
import bird3 from '../hosted-media/sounds/bird-3.m4a';
import guitar1 from '../hosted-media/sounds/guitar-1.m4a';
import guitar2 from '../hosted-media/sounds/guitar-2.m4a';
import guitar3 from '../hosted-media/sounds/guitar-3.m4a';
import kiln from '../hosted-media/sounds/kiln.m4a';
import tileScrape from '../hosted-media/sounds/tile-scrape.wav';
import tileLift from '../hosted-media/sounds/tile-lift.wav';
import tileSet1 from '../hosted-media/sounds/tile-set-1.wav';
import tileSet2 from '../hosted-media/sounds/tile-set-2.wav';
import clink1 from '../hosted-media/sounds/clink-1.wav';
import clink2 from '../hosted-media/sounds/clink-2.wav';
import brush1 from '../hosted-media/sounds/brush-1.wav';
import brush2 from '../hosted-media/sounds/brush-2.wav';
import brush3 from '../hosted-media/sounds/brush-3.wav';
import brush4 from '../hosted-media/sounds/brush-4.wav';
import brush5 from '../hosted-media/sounds/brush-5.wav';

/**
 * The street's sound, from real recordings (field-guide.md lists them).
 *
 * It's mixed like a scene in a film: one thing at a time has your ear. A quiet bed of one Lisbon street runs underneath.
 * Now and then something happens a little way off, at a spot on the street, so it moves as you stroll. When the guitar
 * plays, the street drops back for it and nothing else happens. Holding a tile muffles the street, as leaning in close would. Tiles, the brush
 * and the kiln are the only things you touch that make a sound: buttons are silent. Everything goes through one
 * volume, and it's meant to sit just above silence.
 */

type Scene = 'day' | 'evening' | 'night';
type Bed = 'morning' | 'evening';
export type Making = 'painting' | 'firing' | 'laying' | null;

const BEDS: Record<Bed, string> = { morning, evening };
/** Which bed each part of the day has, and how loud. Late at night the same street has mostly gone in. */
const SCENES: Record<Scene, { bed: Bed; gain: number }> = {
  day: { bed: 'morning', gain: 0.7 },
  evening: { bed: 'evening', gain: 0.6 },
  night: { bed: 'evening', gain: 0.3 },
};
const BED_CROSSFADE = 6;
/** How long the street takes to come up, as the opening does. */
const ARRIVE = 3;

/** Moments, with how loud each sits against the bed, when it belongs, and whether it carries to the lookout. */
const MOMENTS: { id: string; urls: string[]; gain: number; scenes: Scene[]; carries?: true }[] = [
  { id: 'birdsong', urls: [bird1, bird2, bird3], gain: 0.32, scenes: ['day'], carries: true },
  { id: 'quarter bells', urls: [quarter], gain: 0.6, scenes: ['day', 'evening', 'night'], carries: true },
  { id: 'tram', urls: [tram], gain: 0.6, scenes: ['day', 'evening'] },
  { id: 'knife sharpener', urls: [flute], gain: 0.12, scenes: ['day'] },
  { id: 'hour bells', urls: [hour], gain: 0.55, scenes: ['evening', 'night'], carries: true },
];

const FIRST_MOMENT: [number, number] = [18, 32];
const BETWEEN_MOMENTS: [number, number] = [55, 120];

/**
 * Someone plays the guitar down the street, from golden hour on. They have one spot, counted in houses as the
 * street's position is, so you can walk up to them. It's a phrase and then a long rest, never a whole song.
 */
const GUITAR = { at: 6.5, gain: 1, phrases: [guitar1, guitar2, guitar3] };
/** The first phrase comes as the opening lands, or soon after the light turns golden. */
const FIRST_PHRASE: [number, number] = [6, 8];
const BETWEEN_PHRASES: [number, number] = [40, 75];
/** How near the guitar sounds, from 1 beside it to almost 0 at the far end of the street. */
const nearness = (houses: number) => 1 / (1 + (houses / 1.9) ** 2);
/** How loud that makes it. It carries the whole street, as music does between stone walls. */
const carried = (near: number) => GUITAR.gain * (0.55 + 0.45 * near);
/** What's left of the street while a phrase plays, and how long it drops back before the first note. */
const HUSH = 0.5;
const BREATH = 1.5;
/** The player eases into a phrase, over this many seconds. */
const EASE = 5;
/** How much of a sound comes back off the houses. */
const ECHO = 0.4;

const BRUSHES = [brush1, brush2, brush3, brush4, brush5];
const SETS = [tileSet1, tileSet2];
const CLINKS = [clink1, clink2];
const TOUCH = [tileScrape, tileLift, ...SETS, ...CLINKS, ...BRUSHES];

const between = ([min, max]: [number, number]) => min + Math.random() * (max - min);
const pick = <T,>(from: T[]) => from[Math.floor(Math.random() * from.length)];

/** How a sound comes back off two rows of tiled houses: a soft scatter that dulls and dies away within two seconds. */
function stoneStreet(ctx: AudioContext) {
  const length = Math.round(ctx.sampleRate * 2);
  const echo = new AudioBuffer({ numberOfChannels: 2, length, sampleRate: ctx.sampleRate });
  const first = Math.round(ctx.sampleRate * 0.025);
  for (let side = 0; side < 2; side++) {
    const samples = echo.getChannelData(side);
    let last = 0;
    for (let i = first; i < length; i++) {
      const gone = i / length;
      last += (Math.random() * 2 - 1 - last) * (0.5 - 0.4 * gone);
      samples[i] = last * Math.exp(-6 * gone) * (1 - gone);
    }
  }
  return echo;
}

/** Safari's say in how a page shares the phone's speaker: 'playback' is heard on silent, 'auto' isn't. */
function setAudioSession(type: 'auto' | 'playback') {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = type;
}

export class StreetSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** Everything out on the street, so a tile held close can muffle all of it at once. */
  private street: BiquadFilterNode | null = null;
  private streetLevel: GainNode | null = null;
  /** The beds together, so they can drop back for the guitar. */
  private bedLevel: GainNode | null = null;
  private echo: ConvolverNode | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private beds = new Map<Bed, GainNode>();
  private timers = new Set<number>();
  private placed = new Set<{ at: number; pan: StereoPannerNode }>();
  private guitar: { source: AudioBufferSourceNode; gain: GainNode; air: BiquadFilterNode; pan: StereoPannerNode; echo: GainNode } | null = null;
  private hasGuitar = false;
  private phrasePlan = 0;
  /** When the last moment is over, by the sound clock. */
  private momentEnds = 0;
  private phrase = Math.floor(Math.random() * GUITAR.phrases.length);
  private deck: string[] = [];
  private lastMoment = '';
  private volume: number;
  private muted = false;
  private scene: Scene = 'day';
  private close = false;
  private open = false;
  private position = 0;
  private making: Making = null;
  private stopMaking: (() => void) | null = null;
  private lastBrush = 0;
  private disposed = false;
  private onPlaying: (playing: boolean) => void;

  constructor(volume: number, onPlaying: (playing: boolean) => void) {
    this.volume = volume;
    this.onPlaying = onPlaying;
  }

  /** Whether the street can be heard. It can't until the browser allows it. */
  get playing() {
    return this.ctx?.state === 'running';
  }

  /**
   * Starts the sound, if the browser allows it yet. Most allow it once you've clicked on the site, so the street calls
   * this as it opens and again on each click or key.
   */
  wake() {
    if (this.muted || this.disposed) return;
    if (this.ctx) {
      if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume();
      return;
    }
    // Larger buffers than the default, so the street doesn't crackle while a busy page is drawing.
    const ctx = new AudioContext({ latencyHint: 'balanced' });
    this.ctx = ctx;
    ctx.onstatechange = () => {
      if (!this.disposed) this.onPlaying(ctx.state === 'running');
    };
    if (document.hidden) void ctx.suspend();
    this.master = new GainNode(ctx, { gain: this.level() });
    this.master.connect(ctx.destination);
    this.streetLevel = new GainNode(ctx, { gain: 1 });
    this.streetLevel.connect(this.master);
    this.street = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 16000, Q: 0.3 });
    this.street.connect(this.streetLevel);
    this.bedLevel = new GainNode(ctx, { gain: 1 });
    this.bedLevel.connect(this.street);
    this.echo = new ConvolverNode(ctx, { buffer: stoneStreet(ctx) });
    this.echo.connect(this.street);
    this.applyCloseness(0.1);
    document.addEventListener('visibilitychange', this.onVisibility);
    for (const url of TOUCH) void this.load(url).catch(() => {});
    this.showScene(ARRIVE);
    this.after(between(FIRST_MOMENT), this.nextMoment);
    this.planPhrase(between(FIRST_PHRASE));
  }

  /**
   * Someone asked for the sound, so it plays even on an iPhone set to silent, which mutes web pages otherwise. Only
   * asking does this: it also pauses whatever else the phone is playing.
   */
  turnOn() {
    setAudioSession('playback');
    this.setMuted(false);
  }

  setVolume(volume: number) {
    this.volume = volume;
    this.applyLevel();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyLevel();
    if (!muted) {
      this.wake();
      return;
    }
    // Once it has faded, the phone gets its speaker back.
    this.after(0.8, () => {
      if (!this.muted) return;
      void this.ctx?.suspend();
      setAudioSession('auto');
    });
  }

  /** Each part of the day has its own street, and its own moments. */
  setScene(scene: Scene) {
    if (scene === this.scene) return;
    this.scene = scene;
    this.deck = [];
    if (this.ctx) this.showScene(4);
  }

  /** Whether the guitar player is out. Sent home mid-phrase, they fade rather than stop. */
  setGuitar(out: boolean) {
    if (out && !this.hasGuitar && this.ctx) this.planPhrase(between(FIRST_PHRASE));
    this.hasGuitar = out;
    if (out || !this.ctx || !this.guitar) return;
    const { source, gain, echo } = this.guitar;
    for (const each of [gain, echo]) each.gain.setTargetAtTime(0, this.ctx.currentTime, 0.8);
    source.stop(this.ctx.currentTime + 4);
    this.guitar = null;
    this.hush(false);
  }

  /** A tile in your hands: the street drops away behind it. */
  setClose(close: boolean) {
    if (close === this.close) return;
    this.close = close;
    this.applyCloseness(close ? 0.35 : 0.8);
  }

  /** At the lookout the street falls behind you, and what's left is birds and bells. */
  setOpen(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.deck = [];
    if (this.ctx) this.fadeBeds(5);
  }

  /** Where you stand on the street, in houses. Sounds keep their spot, so they pass you as you walk. */
  setPosition(houses: number) {
    this.position = houses;
    const now = this.ctx?.currentTime ?? 0;
    for (const sound of this.placed) sound.pan.pan.setTargetAtTime(this.panAt(sound.at), now, 0.12);
    this.placeGuitar(0.3);
  }

  pullTile() {
    void this.touch(tileScrape, 0.35);
    void this.touch(tileLift, 0.4, 0.14);
    this.haptic(10);
  }

  returnTile() {
    void this.touch(pick(SETS), 0.5);
    this.haptic(8);
  }

  /** A new house takes its place on the street. */
  houseArrives() {
    void this.touch(tileSet1, 0.45);
    void this.touch(clink1, 0.16, 0.22);
    this.haptic(12);
  }

  /** One stroke of the brush while you draw. Faster strokes are a little louder. */
  brush(speed: number) {
    const now = performance.now();
    if (now - this.lastBrush < 260) return;
    this.lastBrush = now;
    void this.touch(pick(BRUSHES), 0.2 + Math.min(1, speed / 24) * 0.25);
  }

  haptic(length: number) {
    if (this.muted || !navigator.userActivation?.hasBeenActive) return;
    navigator.vibrate?.(length);
  }

  /** The work going on while a house is made: the tile is painted, then fired, then laid. */
  setMaking(making: Making) {
    if (making === this.making) return;
    this.making = making;
    this.stopMaking?.();
    this.stopMaking = null;
    if (!this.ctx || !making) return;
    if (making === 'firing') {
      this.stopMaking = this.loopFire();
      return;
    }
    let live = true;
    const work = () => {
      if (!live) return;
      if (making === 'painting') {
        void this.touch(pick(BRUSHES), 0.16 + Math.random() * 0.14);
        this.after(between([0.7, 1.9]), work);
      } else {
        void this.touch(pick(SETS), 0.16 + Math.random() * 0.1);
        if (Math.random() < 0.25) void this.touch(pick(CLINKS), 0.06, 0.1);
        this.after(between([0.45, 1.1]), work);
      }
    };
    work();
    this.stopMaking = () => {
      live = false;
    };
  }

  dispose() {
    this.disposed = true;
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    document.removeEventListener('visibilitychange', this.onVisibility);
    void this.ctx?.close();
    this.ctx = null;
    setAudioSession('auto');
  }

  private onVisibility = () => {
    if (!this.ctx) return;
    if (document.hidden) void this.ctx.suspend();
    else if (!this.muted) void this.ctx.resume();
  };

  /** The ear hears level unevenly, so the slider's lower half gets most of the quiet. */
  private level() {
    return this.muted ? 0 : this.volume ** 1.6;
  }

  private applyLevel() {
    if (this.ctx) this.master?.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.15);
  }

  private applyCloseness(seconds: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.street?.frequency.setTargetAtTime(this.close ? 520 : 16000, now, seconds);
    this.streetLevel?.gain.setTargetAtTime(this.close ? 0.5 : 1, now, seconds);
  }

  private panAt(at: number) {
    return Math.max(-0.85, Math.min(0.85, (at - this.position) / 2.5));
  }

  private after(seconds: number, run: () => void) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, seconds * 1000);
    this.timers.add(timer);
  }

  private load(url: string): Promise<AudioBuffer> {
    const known = this.buffers.get(url);
    if (known) return known;
    const ctx = this.ctx!;
    const loading = fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`Sound ${url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then(data => ctx.decodeAudioData(data));
    loading.catch(() => this.buffers.delete(url));
    this.buffers.set(url, loading);
    return loading;
  }

  private showScene(seconds: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const name = SCENES[this.scene].bed;
    if (!this.beds.has(name)) {
      const bed = new GainNode(ctx, { gain: 0 });
      bed.connect(this.bedLevel!);
      this.beds.set(name, bed);
      void this.load(BEDS[name]).then(
        buffer => {
          if (this.disposed) return;
          this.playBed(buffer, bed, ctx.currentTime + 0.05, Math.random() * buffer.duration * 0.6);
          this.fadeBeds(seconds);
        },
        () => this.beds.delete(name),
      );
    }
    this.fadeBeds(seconds);
  }

  private fadeBeds(seconds: number) {
    const now = this.ctx!.currentTime;
    const { bed: name, gain } = SCENES[this.scene];
    for (const [each, bed] of this.beds) bed.gain.setTargetAtTime(each !== name ? 0 : this.open ? gain * 0.4 : gain, now, seconds / 3);
  }

  /** Plays a bed through, and starts it again under its own last seconds, so the loop has no seam. */
  private playBed(buffer: AudioBuffer, bed: GainNode, start: number, offset: number) {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return;
    const length = buffer.duration - offset;
    const source = new AudioBufferSourceNode(ctx, { buffer });
    const fade = new GainNode(ctx, { gain: 0 });
    const curve = (rising: boolean) =>
      Float32Array.from({ length: 33 }, (_, i) => Math.sin(((rising ? i : 32 - i) / 32) * (Math.PI / 2)));
    fade.gain.setValueCurveAtTime(curve(true), start, BED_CROSSFADE);
    fade.gain.setValueCurveAtTime(curve(false), start + length - BED_CROSSFADE, BED_CROSSFADE);
    source.connect(fade).connect(bed);
    source.start(start, offset);
    const next = start + length - BED_CROSSFADE;
    // Timed by the sound clock, which stops while the tab is hidden, not by a timer, which doesn't.
    const marker = new ConstantSourceNode(ctx, { offset: 0 });
    marker.connect(bed);
    marker.start(start);
    marker.stop(next - 2);
    marker.onended = () => this.playBed(buffer, bed, Math.max(next, ctx.currentTime), 0);
  }

  private nextMoment = () => {
    if (this.guitar) {
      this.after(between([18, 30]), this.nextMoment);
      return;
    }
    this.after(between(BETWEEN_MOMENTS), this.nextMoment);
    // Nothing happens down the street while you're looking closely at a tile, or while no one can hear it.
    if (this.ctx?.state !== 'running' || this.muted || this.close) return;
    void this.playMoment();
  };

  /** One phrase is planned at a time: a new plan replaces the last. */
  private planPhrase(seconds: number) {
    const plan = ++this.phrasePlan;
    this.after(seconds, () => {
      if (plan === this.phrasePlan) this.nextPhrase();
    });
  }

  /** The street drops back for the guitar, then comes up again behind it. */
  private hush(quiet: boolean, at = this.ctx?.currentTime ?? 0) {
    this.bedLevel?.gain.cancelScheduledValues(at).setTargetAtTime(quiet ? HUSH : 1, at, quiet ? 0.7 : 2.2);
  }

  private nextPhrase = () => {
    const busy = this.momentEnds - (this.ctx?.currentTime ?? 0);
    if (busy > 0) {
      this.planPhrase(busy + 3);
      return;
    }
    this.planPhrase(between(BETWEEN_PHRASES));
    if (this.ctx?.state !== 'running' || this.muted || !this.hasGuitar || this.guitar) return;
    void this.playPhrase();
  };

  private async playPhrase() {
    const url = GUITAR.phrases[this.phrase++ % GUITAR.phrases.length]!;
    const buffer = await this.load(url).catch(() => null);
    const ctx = this.ctx;
    if (!buffer || !ctx || this.disposed || !this.hasGuitar) return;
    const source = new AudioBufferSourceNode(ctx, { buffer });
    const near = nearness(GUITAR.at - this.position);
    const gain = new GainNode(ctx, { gain: carried(near) });
    // Distance takes the top off a sound before it takes the rest.
    const air = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2500 + 8000 * near, Q: 0.3 });
    const pan = new StereoPannerNode(ctx, { pan: this.panAt(GUITAR.at) * 0.6 });
    const ease = new GainNode(ctx, { gain: 0.35 });
    source.connect(ease).connect(air).connect(gain).connect(pan).connect(this.street!);
    // The echo is as loud wherever you stand, so from far off you hear more of the street and less of the strings.
    const echo = new GainNode(ctx, { gain: GUITAR.gain * ECHO });
    air.connect(echo).connect(this.echo!);
    const playing = { source, gain, air, pan, echo };
    this.guitar = playing;
    source.onended = () => {
      pan.disconnect();
      if (this.guitar === playing) this.guitar = null;
    };
    const starts = ctx.currentTime + BREATH;
    this.hush(true);
    // Coming up again under the last notes, so they don't leave a hole.
    this.hush(false, starts + buffer.duration - 3);
    ease.gain.setValueAtTime(0.35, starts).linearRampToValueAtTime(1, starts + EASE);
    source.start(starts);
  }

  /** As you walk, the guitar comes closer or falls behind. */
  private placeGuitar(seconds: number) {
    if (!this.ctx || !this.guitar) return;
    const near = nearness(GUITAR.at - this.position);
    this.guitar.gain.gain.setTargetAtTime(carried(near), this.ctx.currentTime, seconds);
    this.guitar.air.frequency.setTargetAtTime(2500 + 8000 * near, this.ctx.currentTime, seconds);
    this.guitar.pan.pan.setTargetAtTime(this.panAt(GUITAR.at) * 0.6, this.ctx.currentTime, seconds);
  }

  private async playMoment() {
    if (!this.deck.length) {
      const ids = MOMENTS.filter(moment => moment.scenes.includes(this.scene) && (!this.open || moment.carries)).map(moment => moment.id);
      this.deck = ids.sort(() => Math.random() - 0.5);
      if (this.deck[0] === this.lastMoment) this.deck.push(this.deck.shift()!);
    }
    const moment = MOMENTS.find(m => m.id === this.deck[0]);
    this.deck.shift();
    if (!moment) return;
    this.lastMoment = moment.id;
    const buffer = await this.load(pick(moment.urls)).catch(() => null);
    const ctx = this.ctx;
    if (!buffer || !ctx || this.disposed) return;
    // Somewhere up to two houses away, on either side.
    const at = this.position + between([0.6, 2]) * (Math.random() < 0.5 ? -1 : 1);
    const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: between([0.98, 1.02]) });
    const gain = new GainNode(ctx, { gain: moment.gain * between([0.75, 1]) });
    const pan = new StereoPannerNode(ctx, { pan: this.panAt(at) });
    source.connect(gain).connect(pan).connect(this.street!);
    gain.connect(new GainNode(ctx, { gain: ECHO })).connect(this.echo!);
    this.momentEnds = ctx.currentTime + buffer.duration;
    const sound = { at, pan };
    this.placed.add(sound);
    source.onended = () => {
      this.placed.delete(sound);
      pan.disconnect();
    };
    source.start();
  }

  private async touch(url: string, gain: number, delay = 0) {
    if (!this.ctx || this.muted) return;
    const asked = performance.now();
    const buffer = await this.load(url).catch(() => null);
    const ctx = this.ctx;
    // A sound that arrives long after the touch is worse than none.
    if (!buffer || !ctx || performance.now() - asked > 400) return;
    const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: between([0.94, 1.06]) });
    source.connect(new GainNode(ctx, { gain })).connect(this.master!);
    source.start(ctx.currentTime + delay);
  }

  private loopFire() {
    const ctx = this.ctx!;
    const gain = new GainNode(ctx, { gain: 0 });
    gain.connect(this.master!);
    let source: AudioBufferSourceNode | null = null;
    let live = true;
    void this.load(kiln).then(
      buffer => {
        if (!live || this.disposed) return;
        source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: 1, loopEnd: buffer.duration - 2.6 });
        source.connect(gain);
        source.start(0, 1);
        gain.gain.setTargetAtTime(0.7, ctx.currentTime, 0.5);
      },
      () => {},
    );
    return () => {
      live = false;
      if (this.disposed) return;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.9);
      source?.stop(ctx.currentTime + 5);
    };
  }
}
