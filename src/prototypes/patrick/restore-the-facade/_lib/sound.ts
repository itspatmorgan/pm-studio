import type { TileSurfaceType } from '../_data/azulejos';

/**
 * Procedural Web Audio & Haptics engine for Restore the Facade.
 * Zero audio files needed — synthesizes tactile conservator textures in real time:
 * - Soft dry bristle sweep (bandpass noise modulated by stroke velocity & tile surface)
 * - Damp cellulose sponge wash (wet resonant ceramic squeak + soft water shush)
 * - Ceramic glaze chime (warm pentatonic porcelain harmonic when a tile gleams clean)
 * - Lime mortar trowel spread (gritty low-mid scrape + soft settle)
 * - Street poster peel (crisp filtered paper tear)
 * - Conservation passport stamp (tactile ink-pad thud + warm chord)
 */
export class ConservationAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private volume = 0.65;
  private lastScrubAt = 0;
  private lastHapticAt = 0;

  // Lisbon street atmospherics state
  private ambienceActive = false;
  private ambienceMaster: GainNode | null = null;
  private airSource: AudioBufferSourceNode | null = null;
  private airLfo: OscillatorNode | null = null;
  private birdTimer: number | null = null;
  private tramTimer: number | null = null;
  private isEvening = false;
  private isDucked = false;

  setMuted(muted: boolean) {
    this.muted = muted;
    this.syncAmbienceGain();
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.syncAmbienceGain();
  }

  getVolume(): number {
    return this.volume;
  }

  private syncAmbienceGain() {
    if (!this.ctx || !this.ambienceMaster) return;
    const t = this.ctx.currentTime;
    const target = this.muted ? 0.0001 : this.volume * (this.isDucked ? 0.32 : 1.0);
    this.ambienceMaster.gain.cancelScheduledValues(t);
    this.ambienceMaster.gain.setTargetAtTime(target, t, 0.18);
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 1.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  vibrate(pattern: number | number[]) {
    if (this.muted || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    const now = performance.now();
    if (now - this.lastHapticAt < 45) return;
    this.lastHapticAt = now;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore browsers that block vibrate
    }
  }

  playScrub(tool: 'brush' | 'sponge', speed: number, surface: TileSurfaceType, cleanRatio: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const nowMs = performance.now();
    const minInterval = tool === 'brush' ? 52 : 68;
    if (nowMs - this.lastScrubAt < minInterval) return;
    this.lastScrubAt = nowMs;

    const t = ctx.currentTime;
    const clampedSpeed = Math.min(1, Math.max(0.15, speed / 26));
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const reliefBoost = surface === 'pressed-relief' || surface === 'raised-aresta' ? 1.18 : 1;

    if (tool === 'brush') {
      // Dry horsehair bristle rustle over ceramic dust
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime((2400 + clampedSpeed * 1500) * reliefBoost, t);
      filter.Q.setValueAtTime(1.4, t);

      const peak = 0.045 * clampedSpeed;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t, Math.random() * 0.9, 0.11);
      if (clampedSpeed > 0.45) this.vibrate(4);
    } else {
      // Damp sponge wash — softer water shush + subtle clean-ceramic harmonic squeak as tile brightens
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950 + clampedSpeed * 650, t);
      filter.Q.setValueAtTime(2.6, t);

      const peak = 0.055 * clampedSpeed;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t, Math.random() * 0.9, 0.13);

      // Subtle glossy ceramic glint resonance when glaze is emerging
      if (cleanRatio > 0.35 && Math.random() < 0.38) {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 1180 + cleanRatio * 540 + (Math.random() - 0.5) * 90;
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.14, t + 0.065);
        og.gain.setValueAtTime(0.0001, t);
        og.gain.linearRampToValueAtTime(0.014 * clampedSpeed, t + 0.015);
        og.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.075);
      }
      if (clampedSpeed > 0.35) this.vibrate(6);
    }
  }

  /** Warm porcelain bell note when a milestone or freshly cleaned tile sparkles */
  playCeramicSparkle(stepIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Warm pentatonic porcelain pitches (C6, D6, E6, G6, A6)
    const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760];
    const freq = notes[stepIndex % notes.length];

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.01, t);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.048, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + 0.38);
    overtone.stop(t + 0.38);
    this.vibrate(10);
  }

  /** Lime mortar trowel seal sound */
  playMortarSeal() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(720, t);
    filter.frequency.linearRampToValueAtTime(1280, t + 0.14);
    filter.Q.setValueAtTime(1.8, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t, 0.1, 0.2);

    // Satisfying ceramic click settle
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.2);
    og.gain.setValueAtTime(0.0001, t + 0.09);
    og.gain.linearRampToValueAtTime(0.04, t + 0.11);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(t + 0.09);
    osc.stop(t + 0.28);
    this.vibrate([10, 20, 14]);
  }

  /** Crisp paper tear when peeling a street paste-up */
  playPaperPeel() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(3600, t + 0.18);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t, 0.25, 0.26);
    this.vibrate([8, 12, 8]);
  }

  /** Warm ink-pad stamp thud + Lisbon major triad when completing restoration or keeping street art */
  playStampCertify() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Low tactile rubber-stamp thud
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(150, t);
    thud.frequency.exponentialRampToValueAtTime(52, t + 0.11);
    tg.gain.setValueAtTime(0.14, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    thud.connect(tg);
    tg.connect(ctx.destination);
    thud.start(t);
    thud.stop(t + 0.14);

    // Warm ceramic chime chord (C5 - E5 - G5 - B5)
    const chord = [523.25, 659.25, 783.99, 987.77];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const start = t + 0.07 + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.042, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.68);
    });
    this.vibrate([16, 25, 12]);
  }

  /** Soft UI click for tool switching */
  playTap() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.035);
    g.gain.setValueAtTime(0.035, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.045);
    this.vibrate(5);
  }

  /** Cascading porcelain clink wave when scrubbing across centuries */
  playTileFlipWave() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const freqs = [660, 784, 880, 1046.5, 1174.66, 1318.5, 1568];
    freqs.forEach((freq, i) => {
      const start = t + i * 0.062;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.012, start + 0.16);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.024, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
    this.vibrate([6, 30, 6]);
  }

  /** Tactile ceramic lift when pulling a tile out of the facade */
  playTilePull() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
    this.vibrate(10);
  }

  /** Soft ceramic settle when returning a tile to the mortar */
  playTileReturn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(195, t + 0.1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.04, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
    this.vibrate(8);
  }

  /** Wet mineral glaze brushstroke on raw bisque clay */
  playGlazeStroke(speed: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScrubAt < 65) return;
    this.lastScrubAt = nowMs;

    const t = ctx.currentTime;
    const s = Math.min(1, Math.max(0.15, speed / 22));
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1350 + s * 900, t);
    filter.Q.setValueAtTime(2.2, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.022 * s, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(t, Math.random() * 0.8, 0.1);
  }

  /** 1020C Grande Fogo kiln firing hum + shimmering glass vitrification chord */
  playKilnFire() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Warm low kiln resonance swell
    const drone = ctx.createOscillator();
    const dg = ctx.createGain();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(110, t);
    drone.frequency.linearRampToValueAtTime(146.83, t + 1.4);
    drone.frequency.linearRampToValueAtTime(110, t + 2.3);
    dg.gain.setValueAtTime(0.0001, t);
    dg.gain.linearRampToValueAtTime(0.075, t + 0.8);
    dg.gain.exponentialRampToValueAtTime(0.0001, t + 2.35);
    drone.connect(dg);
    dg.connect(ctx.destination);
    drone.start(t);
    drone.stop(t + 2.4);

    // Shimmering glazed porcelain harmonic bloom at peak vitrification
    const chime = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chime.forEach((freq, idx) => {
      const start = t + 1.15 + idx * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.036, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.0);
    });
    this.vibrate([12, 80, 18, 60, 10]);
  }

  /**
   * Starts subtle procedural Lisbon street atmospherics:
   * - Soft Atlantic breeze / distant city air bed
   * - Occasional Lisbon swallows & courtyard birds chirping across the stereo field
   * - Periodic distant Tram 28 bell ("ding-ding") & gentle rolling rail rumble
   */
  startStreetAmbience() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.ambienceActive) return;

    this.ambienceActive = true;
    const t = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.linearRampToValueAtTime(this.volume, t + 1.4);
    master.connect(ctx.destination);
    this.ambienceMaster = master;

    // 1. Subtle Atlantic breeze & distant Lisbon city air
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.noiseBuffer;
    airSrc.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.setValueAtTime(320, t);
    airFilter.Q.setValueAtTime(0.65, t);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.022, t);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, t);
    lfoGain.gain.setValueAtTime(100, t);
    lfo.connect(lfoGain);
    lfoGain.connect(airFilter.frequency);

    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(master);

    airSrc.start(t);
    lfo.start(t);
    this.airSource = airSrc;
    this.airLfo = lfo;

    // 2. Schedule gentle Lisbon swallows & courtyard birds
    const scheduleBird = () => {
      if (!this.ambienceActive) return;
      const delay = this.isEvening ? 9000 + Math.random() * 9000 : 4200 + Math.random() * 5600;
      this.birdTimer = window.setTimeout(() => {
        if (!this.ambienceActive) return;
        this.playBirdChirp();
        scheduleBird();
      }, delay);
    };
    this.birdTimer = window.setTimeout(() => {
      if (this.ambienceActive) {
        this.playBirdChirp();
        scheduleBird();
      }
    }, 1800);

    // 3. Schedule distant Lisbon Tram 28 passing by with gentle brass bell + rolling rails
    const scheduleTram = () => {
      if (!this.ambienceActive) return;
      const delay = 20000 + Math.random() * 14000;
      this.tramTimer = window.setTimeout(() => {
        if (!this.ambienceActive) return;
        this.playDistantTram();
        scheduleTram();
      }, delay);
    };
    this.tramTimer = window.setTimeout(() => {
      if (this.ambienceActive) {
        this.playDistantTram();
        scheduleTram();
      }
    }, 7500);
  }

  /** Softly ducks street ambiance when pulling a tile forward or firing in the kiln */
  setAmbienceDuck(ducked: boolean) {
    this.isDucked = ducked;
    this.syncAmbienceGain();
  }

  /** Adjusts bird cadence for twilight / Blue Hour */
  setAmbienceEvening(isEvening: boolean) {
    this.isEvening = isEvening;
  }

  stopStreetAmbience() {
    this.ambienceActive = false;
    if (this.birdTimer !== null) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.tramTimer !== null) {
      window.clearTimeout(this.tramTimer);
      this.tramTimer = null;
    }
    try {
      this.airSource?.stop();
      this.airLfo?.stop();
    } catch {
      // Ignore already-stopped nodes
    }
    this.airSource = null;
    this.airLfo = null;
    this.ambienceMaster?.disconnect();
    this.ambienceMaster = null;
  }

  private playBirdChirp() {
    if (!this.ctx || !this.ambienceMaster || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.setValueAtTime((Math.random() - 0.5) * 1.4, t);
      pan.connect(this.ambienceMaster);
    }
    const dest = pan ?? this.ambienceMaster;

    // 2 to 3 delicate sunlit swallow / sparrow notes
    const noteCount = 2 + (Math.random() > 0.45 ? 1 : 0);
    const base = 2450 + Math.random() * 1100;
    for (let i = 0; i < noteCount; i++) {
      const start = t + i * (0.095 + Math.random() * 0.045);
      const dur = 0.065 + Math.random() * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * (0.95 + Math.random() * 0.14), start);
      osc.frequency.exponentialRampToValueAtTime(base * (1.28 + Math.random() * 0.18), start + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(base * 0.88, start + dur);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.02 + Math.random() * 0.01, start + dur * 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(g);
      g.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    }
  }

  private playDistantTram() {
    if (!this.ctx || !this.ambienceMaster || !this.noiseBuffer || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dir = Math.random() > 0.5 ? 1 : -1;

    // 1. Gentle steel-rail rumble panning slowly across the Lisbon street (~4.6s)
    const railSrc = ctx.createBufferSource();
    railSrc.buffer = this.noiseBuffer;
    railSrc.loop = true;

    const railFilter = ctx.createBiquadFilter();
    railFilter.type = 'bandpass';
    railFilter.frequency.setValueAtTime(165, t);
    railFilter.Q.setValueAtTime(2.4, t);

    const railGain = ctx.createGain();
    railGain.gain.setValueAtTime(0.0001, t);
    railGain.gain.linearRampToValueAtTime(0.026, t + 1.6);
    railGain.gain.linearRampToValueAtTime(0.02, t + 3.0);
    railGain.gain.exponentialRampToValueAtTime(0.0001, t + 4.8);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.setValueAtTime(-0.75 * dir, t);
      pan.pan.linearRampToValueAtTime(0.75 * dir, t + 4.8);
      railSrc.connect(railFilter);
      railFilter.connect(railGain);
      railGain.connect(pan);
      pan.connect(this.ambienceMaster);
    } else {
      railSrc.connect(railFilter);
      railFilter.connect(railGain);
      railGain.connect(this.ambienceMaster);
    }
    railSrc.start(t);
    railSrc.stop(t + 4.9);

    // 2. Classic Lisbon Tram 28 double brass bell ("ding-ding!")
    const bellDest = pan ?? this.ambienceMaster;
    const dings = [t + 1.15, t + 1.48];
    const partials = [
      { freq: 1175, amp: 0.026, decay: 0.8 },
      { freq: 2355, amp: 0.012, decay: 0.45 },
      { freq: 3110, amp: 0.006, decay: 0.25 },
    ];
    for (const start of dings) {
      for (const p of partials) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(p.amp, start + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);
        osc.connect(g);
        g.connect(bellDest);
        osc.start(start);
        osc.stop(start + p.decay + 0.02);
      }
    }
  }
}
