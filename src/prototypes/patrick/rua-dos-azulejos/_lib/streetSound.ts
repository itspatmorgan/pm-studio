import { BEDS, BRUSHES, CLINKS, MOMENTS, PHRASES, SETS, SOUNDS, TOUCH } from '../_data/streetSounds';
import mix from '../_sound/mix.json';
import { whenQuiet } from './opening';
import { rainSound } from './rainSound';
import {
  BEDS_IN_RAIN,
  BED_HEAD,
  BREATH,
  LIGHTS,
  OPEN_AIR,
  guitarFrom,
  hush,
  mixer,
  panAt,
  playBedOnce,
  playGuitar,
  playMoment,
  soundInto,
  type Bed,
  type Channel,
  type Light,
  type Mix,
  type SoundId,
  type Strip,
} from './soundMix';

/**
 * The street's sound, from real recordings (making-of/tile-history.md lists them).
 *
 * It's mixed like a scene in a film: one thing at a time has your ear. A quiet bed of one Lisbon street runs underneath.
 * Now and then something happens a little way off, at a spot on the street, so it moves as you stroll. When the guitar
 * plays, the street drops back for it and nothing else happens. Holding a tile muffles the street, as leaning in close would. Tiles, the brush
 * and the kiln are the only things you touch that make a sound: buttons are silent. Everything goes through one
 * volume, and it's meant to sit just above silence.
 */

export type Making = 'painting' | 'firing' | 'laying' | null;

const MIX = mix as Mix;
/** How long the street takes to come up: right away, with the title, but not with a jolt. */
const ARRIVE = 1.2;

const FIRST_MOMENT: [number, number] = [18, 32];
const BETWEEN_MOMENTS: [number, number] = [55, 120];

/** Seconds the rain takes to come or go, a little longer than the picture, as rain does. */
const RAIN_FADE = 3;

/** The first phrase comes as the opening lands, and soon after each change of light. */
const FIRST_PHRASE: [number, number] = [6, 8];
const BETWEEN_PHRASES: [number, number] = [40, 75];
const between = ([min, max]: [number, number]) => min + Math.random() * (max - min);
const pick = <T,>(from: T[]) => from[Math.floor(Math.random() * from.length)];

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
  /** The beds' share of the street in this weather. */
  private bedWeather: GainNode | null = null;
  private rain: GainNode | null = null;
  private raining = false;
  /** Each track's way out, with the settings made in the Sound view (_sound/mix.json). */
  private desk: Record<Strip, Channel> | null = null;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private beds = new Map<Bed, GainNode>();
  private timers = new Set<number>();
  private placed = new Set<{ at: number; pan: StereoPannerNode }>();
  private guitar: { source: AudioBufferSourceNode; gain: GainNode; air: BiquadFilterNode; pan: StereoPannerNode; far: GainNode } | null = null;
  private phrasePlan = 0;
  /** When the last moment is over, by the sound clock. */
  private momentEnds = 0;
  private phrase = Math.floor(Math.random() * PHRASES.length);
  private deck: string[] = [];
  private lastMoment = '';
  private volume: number;
  private silenced = false;
  private light: Light = 'day';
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

  /** Whether it's been turned off, so nothing but turning it on again starts it. */
  get muted() {
    return this.silenced;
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
    if (this.silenced || this.disposed) return;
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
    this.street = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: OPEN_AIR, Q: 0.3 });
    this.street.connect(this.streetLevel);
    this.bedLevel = new GainNode(ctx, { gain: 1 });
    this.desk = mixer(ctx, this.street, this.master, Object.keys(LIGHTS).map(light => MIX[light as Light]));
    this.bedWeather = new GainNode(ctx, { gain: this.raining ? BEDS_IN_RAIN : 1 });
    this.bedLevel.connect(this.bedWeather);
    this.bedWeather.connect(this.desk.street.dry);
    this.bedWeather.connect(this.desk.street.wet);
    for (const each of Object.values(this.desk)) each.shape(MIX[this.light], 0);
    this.desk.touch.shape(MIX.touch, 0);
    this.applyCloseness(0.1);
    document.addEventListener('visibilitychange', this.onVisibility);
    for (const id of TOUCH) void this.load(SOUNDS[id]).catch(() => {});
    this.showScene(ARRIVE);
    if (this.raining) this.showRain(ARRIVE);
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
    this.silenced = muted;
    this.applyLevel();
    if (!muted) {
      this.wake();
      return;
    }
    // Once it has faded, the phone gets its speaker back.
    this.after(0.8, () => {
      if (!this.silenced) return;
      void this.ctx?.suspend();
      setAudioSession('auto');
    });
  }

  /** Each light has its own street, its own moments and its own mix, and opens with the guitar. */
  setLight(light: Light) {
    if (light === this.light) return;
    if (LIGHTS[light].scene !== LIGHTS[this.light].scene) this.deck = [];
    this.light = light;
    if (!this.ctx) return;
    this.showScene(4);
    if (this.raining) this.showRain(4);
    if (!this.guitar) this.planPhrase(between(FIRST_PHRASE));
  }

  /** Rain falls on the street, or stops. The street's own sounds thin out under it. */
  setRain(raining: boolean) {
    if (raining === this.raining) return;
    this.raining = raining;
    if (this.ctx) this.showRain(RAIN_FADE);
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
    for (const sound of this.placed) sound.pan.pan.setTargetAtTime(panAt(sound.at, this.position), now, 0.12);
    this.placeGuitar(0.3);
  }

  pullTile() {
    void this.touch('tile-scrape', 0.35);
    void this.touch('tile-lift', 0.4, 0.14);
    this.haptic(10);
  }

  returnTile() {
    void this.touch(pick(SETS), 0.5);
    this.haptic(8);
  }

  /** A new house takes its place on the street. */
  houseArrives() {
    void this.touch('tile-set-1', 0.45);
    void this.touch('clink-1', 0.16, 0.22);
    this.haptic(12);
  }

  /** A snapshot is taken: a camera's shutter, open and shut. */
  shutter() {
    this.tick(0, 0.05, 3200, 0.5);
    this.tick(0.07, 0.04, 2400, 0.32);
    this.haptic(6);
  }

  /** A rubber stamp pressed onto card. `soft` is the postmark, after the stamp. */
  stampDown(soft = false) {
    const ctx = this.ctx;
    if (!ctx || this.silenced) return;
    const at = ctx.currentTime;
    const body = new OscillatorNode(ctx, { type: 'sine', frequency: soft ? 120 : 96 });
    body.frequency.exponentialRampToValueAtTime(soft ? 70 : 52, at + 0.12);
    const level = new GainNode(ctx, { gain: 0 });
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(soft ? 0.22 : 0.4, at + 0.006);
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
    body.connect(level).connect(this.touchOut());
    body.start(at);
    body.stop(at + 0.2);
    this.tick(0, 0.03, soft ? 900 : 700, soft ? 0.18 : 0.3);
    this.haptic(soft ? 8 : 14);
  }

  /** A short burst of filtered noise: a click, or the paper's slap under a stamp. */
  private tick(delay: number, length: number, frequency: number, gain: number) {
    const ctx = this.ctx;
    if (!ctx || this.silenced) return;
    const buffer = new AudioBuffer({ length: Math.ceil(ctx.sampleRate * length), sampleRate: ctx.sampleRate });
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const source = new AudioBufferSourceNode(ctx, { buffer });
    const band = new BiquadFilterNode(ctx, { type: 'bandpass', frequency, Q: 1.1 });
    source.connect(band).connect(new GainNode(ctx, { gain })).connect(this.touchOut());
    source.start(ctx.currentTime + delay);
  }

  /** Where a made sound goes: in with the touches, as loud as a tile set down. */
  private touchOut() {
    return soundInto(this.ctx!, 'tile-set-2', this.desk!.touch).shape(MIX.touch).dry;
  }

  /** One stroke of the brush while you draw. Faster strokes are a little louder. */
  brush(speed: number) {
    const now = performance.now();
    if (now - this.lastBrush < 260) return;
    this.lastBrush = now;
    void this.touch(pick(BRUSHES), 0.2 + Math.min(1, speed / 24) * 0.25);
  }

  haptic(length: number) {
    if (this.silenced || !navigator.userActivation?.hasBeenActive) return;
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
    else if (!this.silenced) void this.ctx.resume();
  };

  /** The ear hears level unevenly, so the slider's lower half gets most of the quiet. */
  private level() {
    return this.silenced ? 0 : this.volume ** 1.6;
  }

  private applyLevel() {
    if (this.ctx) this.master?.gain.setTargetAtTime(this.level(), this.ctx.currentTime, 0.15);
  }

  private applyCloseness(seconds: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.street?.frequency.setTargetAtTime(this.close ? 520 : OPEN_AIR, now, seconds);
    this.streetLevel?.gain.setTargetAtTime(this.close ? 0.5 : 1, now, seconds);
  }

  private showRain(seconds: number) {
    const ctx = this.ctx;
    if (!ctx || !this.desk) return;
    const now = ctx.currentTime;
    this.bedWeather?.gain.setTargetAtTime(this.raining ? BEDS_IN_RAIN : 1, now, seconds / 3);
    if (this.rain) {
      this.rain.gain.setTargetAtTime(this.raining ? 1 : 0, now, seconds / 3);
      return;
    }
    if (!this.raining) return;
    // Made once, away from the page, since making it takes a moment and the street may be mid-fade.
    const desk = this.desk;
    const level = new GainNode(ctx, { gain: 0 });
    this.rain = level;
    void rainSound(ctx).then(fall => {
      if (this.disposed) return;
      // Through its own track, set in the Sound view.
      level.connect(desk.rain.dry);
      level.connect(desk.rain.wet);
      const source = new AudioBufferSourceNode(ctx, { buffer: fall, loop: true });
      source.connect(level);
      source.start(ctx.currentTime + 0.05, Math.random() * fall.duration);
      this.showRain(seconds);
    });
  }

  private after(seconds: number, run: () => void) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, seconds * 1000);
    this.timers.add(timer);
  }

  /** Until the street can be heard, its recordings leave the connection to the opening's pictures. */
  private wanted() {
    if (this.playing) return Promise.resolve();
    return new Promise<void>(resolve => {
      this.ctx!.addEventListener('statechange', () => this.playing && resolve());
      whenQuiet(resolve);
    });
  }

  private load(url: string): Promise<AudioBuffer> {
    const known = this.buffers.get(url);
    if (known) return known;
    const ctx = this.ctx!;
    const loading = this.wanted()
      .then(() => fetch(url))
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
    for (const [strip, each] of Object.entries(this.desk!)) if (strip !== 'touch') each.shape(MIX[this.light], seconds / 3);
    const name = LIGHTS[this.light].bed;
    if (!this.beds.has(name)) {
      const bed = new GainNode(ctx, { gain: 0 });
      bed.connect(this.bedLevel!);
      this.beds.set(name, bed);
      void this.load(BEDS[name]).then(
        buffer => {
          if (this.disposed) return;
          // Somewhere past the recording's own fade-in, which is only there for the loop, so it's heard at once.
          const offset = BED_HEAD + Math.random() * (buffer.duration * 0.6 - BED_HEAD);
          this.playBed(buffer, bed, ctx.currentTime + 0.05, offset, seconds);
          this.fadeBeds(seconds);
        },
        () => this.beds.delete(name),
      );
    }
    this.fadeBeds(seconds);
  }

  private fadeBeds(seconds: number) {
    const now = this.ctx!.currentTime;
    const { bed: name } = LIGHTS[this.light];
    for (const [each, bed] of this.beds) bed.gain.setTargetAtTime(each !== name ? 0 : this.open ? 0.4 : 1, now, seconds / 3);
  }

  /** Plays a bed through, and starts it again under its own last seconds, so the loop has no seam. */
  private playBed(buffer: AudioBuffer, bed: GainNode, start: number, offset: number, fadeIn?: number) {
    const ctx = this.ctx;
    if (!ctx || this.disposed) return;
    const next = playBedOnce(ctx, buffer, bed, start, offset, fadeIn);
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
    if (this.ctx?.state !== 'running' || this.silenced || this.close) return;
    void this.playMoment();
  };

  /** One phrase is planned at a time: a new plan replaces the last. */
  private planPhrase(seconds: number) {
    const plan = ++this.phrasePlan;
    this.after(seconds, () => {
      if (plan === this.phrasePlan) this.nextPhrase();
    });
  }

  private nextPhrase = () => {
    const busy = this.momentEnds - (this.ctx?.currentTime ?? 0);
    if (busy > 0) {
      this.planPhrase(busy + 3);
      return;
    }
    this.planPhrase(between(BETWEEN_PHRASES));
    if (this.ctx?.state !== 'running' || this.silenced || this.guitar) return;
    void this.playPhrase();
  };

  private async playPhrase() {
    const id = PHRASES[this.phrase++ % PHRASES.length]!;
    const buffer = await this.load(SOUNDS[id]).catch(() => null);
    const ctx = this.ctx;
    if (!buffer || !ctx || this.disposed) return;
    const starts = ctx.currentTime + BREATH;
    const playing = playGuitar(ctx, buffer, this.position, starts, soundInto(ctx, id, this.desk!.guitar).shape(MIX[this.light]));
    this.guitar = playing;
    playing.source.onended = () => {
      playing.pan.disconnect();
      if (this.guitar === playing) this.guitar = null;
    };
    this.hush(true);
    // Coming up again under the last notes, so they don't leave a hole.
    this.hush(false, starts + buffer.duration - 3);
  }

  private hush(quiet: boolean, at = this.ctx?.currentTime ?? 0) {
    if (this.bedLevel) hush(this.bedLevel.gain, quiet, at);
  }

  /** As you walk, the guitar comes closer or falls behind. */
  private placeGuitar(seconds: number) {
    if (!this.ctx || !this.guitar) return;
    const { gain, air, pan } = guitarFrom(this.position);
    const now = this.ctx.currentTime;
    this.guitar.gain.gain.setTargetAtTime(gain, now, seconds);
    this.guitar.air.frequency.setTargetAtTime(air, now, seconds);
    this.guitar.pan.pan.setTargetAtTime(pan, now, seconds);
  }

  private async playMoment() {
    if (!this.deck.length) {
      const ids = MOMENTS.filter(moment => moment.scenes.includes(LIGHTS[this.light].scene) && (!this.open || moment.carries)).map(moment => moment.id);
      this.deck = ids.sort(() => Math.random() - 0.5);
      if (this.deck[0] === this.lastMoment) this.deck.push(this.deck.shift()!);
    }
    const moment = MOMENTS.find(m => m.id === this.deck[0]);
    this.deck.shift();
    if (!moment) return;
    this.lastMoment = moment.id;
    const id = pick(moment.sounds)!;
    const buffer = await this.load(SOUNDS[id]).catch(() => null);
    const ctx = this.ctx;
    if (!buffer || !ctx || this.disposed) return;
    // Somewhere up to two houses away, on either side.
    const at = this.position + between([0.6, 2]) * (Math.random() < 0.5 ? -1 : 1);
    // A little softer or louder than its level in the mix, as no two trams are the same.
    const heard = { gain: between([0.86, 1.14]), pan: panAt(at, this.position), rate: between([0.98, 1.02]) };
    const { source, pan } = playMoment(ctx, buffer, heard, ctx.currentTime, soundInto(ctx, id, this.desk!.passing).shape(MIX[this.light]));
    this.momentEnds = ctx.currentTime + buffer.duration;
    const sound = { at, pan };
    this.placed.add(sound);
    source.onended = () => {
      this.placed.delete(sound);
      pan.disconnect();
    };
  }

  private async touch(id: SoundId | undefined, gain: number, delay = 0) {
    if (!this.ctx || this.silenced || !id) return;
    const asked = performance.now();
    const buffer = await this.load(SOUNDS[id]).catch(() => null);
    const ctx = this.ctx;
    // A sound that arrives long after the touch is worse than none.
    if (!buffer || !ctx || performance.now() - asked > 400) return;
    const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: between([0.94, 1.06]) });
    source.connect(new GainNode(ctx, { gain })).connect(soundInto(ctx, id, this.desk!.touch).shape(MIX.touch).dry);
    source.start(ctx.currentTime + delay);
  }

  private loopFire() {
    const ctx = this.ctx!;
    const gain = new GainNode(ctx, { gain: 0 });
    gain.connect(soundInto(ctx, 'kiln', this.desk!.touch).shape(MIX.touch).dry);
    let source: AudioBufferSourceNode | null = null;
    let live = true;
    void this.load(SOUNDS.kiln).then(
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
