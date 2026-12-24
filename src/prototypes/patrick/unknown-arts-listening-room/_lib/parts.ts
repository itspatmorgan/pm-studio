// A song played from its separate instruments, so each can be turned up, down or off while it plays. A whole song taken
// apart is far too much for a phone to hold, so each file is kept as it came and only the next few seconds are opened.
// The files are plain AAC streams, which can be cut between any two frames. Each cut starts a little early and is faded
// over the one before, so there is nothing to hear at the joins.
import type { DeskSpec } from '../_records/record';

const SAMPLES = 1024;
const RATE = 44100;
/** How many frames are opened at a time: about eight seconds. */
const RUN = 344;
const EARLY = 6;
const LATE = 4;
const JOIN = 0.02;
const AHEAD = 10;
const RUN_SECONDS = (RUN * SAMPLES) / RATE;

type File = { data: Uint8Array<ArrayBuffer>; frames: number[] };
const files = new Map<string, Promise<File>>();
/** Reads a file once and finds where each of its frames begins. */
function read(src: string) {
  let found = files.get(src);
  if (!found) {
    found = fetch(src)
      .then(answer => {
        if (!answer.ok) throw new Error(`${answer.status} for a part of the song`);
        return answer.arrayBuffer();
      })
      .then(buffer => {
        const data = new Uint8Array(buffer);
        const frames: number[] = [];
        let at = 0;
        while (at + 7 < data.length && data[at] === 0xff && (data[at + 1]! & 0xf0) === 0xf0) {
          frames.push(at);
          at += ((data[at + 3]! & 3) << 11) | (data[at + 4]! << 3) | (data[at + 5]! >> 5);
        }
        frames.push(at);
        return { data, frames };
      });
    found.catch(() => files.delete(src));
    files.set(src, found);
  }
  return found;
}

type Voice = { source: AudioBufferSourceNode; fade: GainNode };

export class Parts {
  readonly out: GainNode;
  private ctx: AudioContext;
  private spec: DeskSpec;
  private gains = new Map<string, GainNode>();
  private files: File[] = [];
  private voices = new Set<Voice>();
  /** Which start this is. Anything still being opened for an earlier one is dropped. */
  private turn = 0;
  private next = 0;
  private zero = 0;
  private at = 0;
  private timer = 0;
  private opening = false;
  going = false;

  constructor(ctx: AudioContext, spec: DeskSpec) {
    this.ctx = ctx;
    this.spec = spec;
    this.out = ctx.createGain();
    for (const { id } of spec.channels) {
      const gain = ctx.createGain();
      gain.connect(this.out);
      this.gains.set(id, gain);
    }
  }

  async load() {
    this.files = await Promise.all(this.spec.channels.map(channel => read(channel.src)));
  }

  /** How loud one instrument is: 1 as it was mixed, 0 off. */
  level(id: string, to: number) {
    this.gains.get(id)?.gain.setTargetAtTime(to * this.spec.level, this.ctx.currentTime, 0.03);
  }

  private open(run: number) {
    const first = Math.max(0, run * RUN - EARLY);
    return Promise.all(
      this.files.map(({ data, frames }) => {
        const last = Math.min(frames.length - 1, (run + 1) * RUN + LATE);
        return first < last ? this.ctx.decodeAudioData(data.slice(frames[first], frames[last]).buffer) : null;
      }),
    );
  }

  private lay(run: number, buffers: (AudioBuffer | null)[], from: number) {
    const start = Math.max(run * RUN_SECONDS, from);
    const end = (run + 1) * RUN_SECONDS;
    const when = this.zero + start;
    const into = start - (Math.max(0, run * RUN - EARLY) * SAMPLES) / RATE + this.spec.late;
    buffers.forEach((buffer, i) => {
      if (!buffer || into >= buffer.duration) return;
      const source = this.ctx.createBufferSource();
      const fade = this.ctx.createGain();
      source.buffer = buffer;
      fade.gain.setValueAtTime(0, when);
      fade.gain.linearRampToValueAtTime(1, when + JOIN);
      fade.gain.setValueAtTime(1, this.zero + end);
      fade.gain.linearRampToValueAtTime(0, this.zero + end + JOIN);
      source.connect(fade).connect(this.gains.get(this.spec.channels[i]!.id)!);
      source.start(when, into);
      source.stop(this.zero + end + JOIN);
      const voice = { source, fade };
      this.voices.add(voice);
      source.onended = () => {
        this.voices.delete(voice);
        fade.disconnect();
      };
    });
  }

  private async pump(turn: number) {
    if (this.opening) return;
    this.opening = true;
    try {
      while (turn === this.turn && this.next * RUN_SECONDS < this.time() + AHEAD) {
        const run = this.next;
        const buffers = await this.open(run);
        if (turn !== this.turn) return;
        this.lay(run, buffers, 0);
        this.next = run + 1;
      }
    } finally {
      this.opening = false;
    }
  }

  /**
   * Starts at a moment in the song. The first stretch has to be opened before it can sound, so `where` is asked again
   * at the last moment: something else may have been playing meanwhile.
   */
  async start(where: () => number) {
    this.stop();
    const turn = this.turn;
    this.at = where();
    // A little ahead, in case the end of a stretch comes while this one is being opened.
    const run = Math.floor((this.at + 0.6) / RUN_SECONDS);
    const [before, buffers] = await Promise.all([run > 0 ? this.open(run - 1) : null, this.open(run)]);
    if (turn !== this.turn) return false;
    const from = where() + 0.06;
    this.zero = this.ctx.currentTime + 0.06 - from;
    if (before && from < run * RUN_SECONDS) this.lay(run - 1, before, from);
    this.lay(run, buffers, from);
    this.next = run + 1;
    this.going = true;
    this.timer = window.setInterval(() => void this.pump(turn), 500);
    void this.pump(turn);
    return true;
  }

  stop() {
    this.at = this.time();
    this.turn++;
    this.going = false;
    window.clearInterval(this.timer);
    const now = this.ctx.currentTime;
    for (const { source, fade } of this.voices) {
      fade.gain.cancelScheduledValues(now);
      fade.gain.setTargetAtTime(0, now, 0.012);
      source.stop(now + 0.1);
    }
    this.voices.clear();
  }

  time() {
    return this.going ? Math.max(0, this.ctx.currentTime - this.zero) : this.at;
  }

  dispose() {
    this.stop();
    window.setTimeout(() => this.out.disconnect(), 500);
  }
}
