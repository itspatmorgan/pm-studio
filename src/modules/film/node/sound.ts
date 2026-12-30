// Records what a page plays, in step with its frames. A page being filmed runs slower or faster than life, so its sound can't be
// listened to. Instead the page is given audio contexts that only move when a frame does: Chrome renders them, exactly as it would
// have played them, up to each frame's time and no further. What the page starts on a frame is heard on that frame.
import type { BrowserContext, Page } from 'playwright';

/** What every recording is kept at. */
export const RATE = 48_000;

/** Runs before the page's own code. `seconds` is as long as a context can last, since Chrome wants to know before it starts. */
const PREPARE = `(seconds => {
  const Offline = window.OfflineAudioContext;
  const BLOCK = 128;
  const contexts = (window.__filmSounds = []);
  class AudioContext extends Offline {
    #state = 'running';
    #at = 0;
    #done = 0;
    #rendered;
    #parts = [];
    constructor({ sampleRate = ${RATE} } = {}) {
      super({ numberOfChannels: 2, length: Math.ceil((sampleRate * seconds) / BLOCK) * BLOCK, sampleRate });
      contexts.push(this);
    }
    get state() { return this.#state; }
    get baseLatency() { return 0; }
    get outputLatency() { return 0; }
    getOutputTimestamp() { return { contextTime: this.currentTime, performanceTime: performance.now() }; }
    #turn(state) {
      if (this.#state === 'closed') return Promise.reject(new DOMException('The context is closed.', 'InvalidStateError'));
      if (this.#state !== state) {
        this.#state = state;
        queueMicrotask(() => this.dispatchEvent(new Event('statechange')));
      }
      return Promise.resolve();
    }
    resume() { return this.#turn('running'); }
    suspend() { return this.#turn('suspended'); }
    close() { return this.#turn('closed'); }
    /** Plays on by a frame. \`video\` is where in the video it is, in ms, or -1 off camera. */
    async __step(ms, video) {
      if (this.#state !== 'running') return;
      const from = this.#at;
      this.#at += ms / 1000;
      if (video >= 0) {
        const last = this.#parts.at(-1);
        if (last && Math.abs(last.video + last.length - video / 1000) < 1e-4 && Math.abs(last.from + last.length - from) < 1e-4) last.length += ms / 1000;
        else this.#parts.push({ video: video / 1000, from, length: ms / 1000 });
      }
      const to = (Math.floor((this.#at * this.sampleRate) / BLOCK) * BLOCK) / this.sampleRate;
      if (to <= this.#done) return;
      if (to >= this.length / this.sampleRate) throw new Error('The page played sound for longer than ' + seconds + ' seconds. Set sound: { seconds } in the take.');
      const there = super.suspend(to);
      if (this.#rendered) super.resume();
      else this.#rendered = this.startRendering();
      await there;
      this.#done = to;
    }
    async __finish() {
      if (!this.#rendered || !this.#parts.length) return null;
      super.resume();
      return { buffer: await this.#rendered, parts: this.#parts };
    }
  }
  window.AudioContext = window.webkitAudioContext = AudioContext;
})`;

const STEP = `(async (ms, video) => {
  const all = [];
  const visit = w => {
    try { for (const c of w.__filmSounds ?? []) all.push(c.__step(ms, video)); } catch { return; }
    for (let i = 0; i < w.frames.length; i++) visit(w.frames[i]);
  };
  visit(window);
  await Promise.all(all);
})`;

/** Everything played while the camera was running, as one recording as long as the video. Where filming was cut, so is the sound. */
const FINISH = `(async length => {
  const all = [];
  const visit = w => {
    try { all.push(...(w.__filmSounds ?? [])); } catch { return; }
    for (let i = 0; i < w.frames.length; i++) visit(w.frames[i]);
  };
  visit(window);
  const played = (await Promise.all(all.map(c => c.__finish()))).filter(Boolean);
  const mix = new OfflineAudioContext(2, Math.max(1, Math.round(length * ${RATE})), ${RATE});
  const FADE = 0.004;
  for (const { buffer, parts } of played)
    for (const { video, from, length: long } of parts) {
      const source = new AudioBufferSourceNode(mix, { buffer });
      const edge = new GainNode(mix, { gain: 0 });
      edge.gain.setValueAtTime(0, video);
      edge.gain.linearRampToValueAtTime(1, video + FADE);
      edge.gain.setValueAtTime(1, Math.max(video + FADE, video + long - FADE));
      edge.gain.linearRampToValueAtTime(0, video + long);
      source.connect(edge).connect(mix.destination);
      source.start(video, from, long);
    }
  const made = await mix.startRendering();
  const [l, r] = [made.getChannelData(0), made.getChannelData(1)];
  const both = new Float32Array(made.length * 2);
  let peak = 0;
  for (let i = 0; i < l.length; i++) {
    both[i * 2] = l[i];
    both[i * 2 + 1] = r[i];
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  }
  window.__filmHeard = new Uint8Array(both.buffer);
  return { bytes: both.byteLength, peak };
})`;

const PART = 3 * 1024 * 1024;

export async function hearPage(context: BrowserContext, seconds: number) {
  await context.addInitScript(`${PREPARE}(${seconds})`);
  return {
    step: (page: Page, ms: number, video: number) => page.evaluate(`${STEP}(${ms}, ${video})`),
    /** The recording, as stereo 32-bit samples. */
    async finish(page: Page, length: number) {
      const { bytes, peak } = (await page.evaluate(`${FINISH}(${length})`)) as { bytes: number; peak: number };
      const parts: Buffer[] = [];
      for (let at = 0; at < bytes; at += PART)
        parts.push(Buffer.from((await page.evaluate(`(() => { const b = window.__filmHeard.subarray(${at}, ${at + PART}); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); })()`)) as string, 'base64'));
      return { samples: Buffer.concat(parts), peak };
    },
  };
}
export type Hearing = Awaited<ReturnType<typeof hearPage>>;
