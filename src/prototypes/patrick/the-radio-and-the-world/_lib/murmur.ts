// The sound of the room before any record is on: people in a museum hall, far off. It is a real recording, played into
// a long reverb with a soft echo so that it sits in this room, and it goes away entirely when the music begins.
export class Murmur {
  private ctx: AudioContext;
  private out: GainNode;
  private voice: HTMLAudioElement;

  /** Make it inside a press: a browser lets sound begin only then. */
  constructor(src: string) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = (this.ctx = new Ctx());
    const voice = (this.voice = new Audio(src));
    voice.loop = true;
    voice.crossOrigin = 'anonymous';
    const source = ctx.createMediaElementSource(voice);

    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(ctx.destination);

    // A little of it straight, most of it off the walls.
    const dry = ctx.createGain();
    dry.gain.value = 0.45;
    source.connect(dry).connect(this.out);

    // The room: three and a half seconds of decaying noise stands in for hard walls and a concrete floor.
    const length = Math.floor(ctx.sampleRate * 3.5);
    const tail = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let side = 0; side < 2; side++) {
      const data = tail.getChannelData(side);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
    }
    const room = ctx.createConvolver();
    room.buffer = tail;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    source.connect(room).connect(wet).connect(this.out);

    // An echo off the far wall: once, clearly, then fainter, and duller each time.
    const echo = ctx.createDelay(1);
    echo.delayTime.value = 0.31;
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 1800;
    const again = ctx.createGain();
    again.gain.value = 0.32;
    const far = ctx.createGain();
    far.gain.value = 0.3;
    source.connect(echo).connect(dull).connect(again).connect(echo);
    dull.connect(far).connect(this.out);
    dull.connect(room);

    void voice.play().catch(() => {});
  }

  /** Bring the room's sound up, or take it away, over `seconds`. */
  present(here: boolean, seconds: number) {
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(here ? 0.8 : 0, now, seconds / 3);
    if (here) void this.voice.play().catch(() => {});
    else window.setTimeout(() => this.out.gain.value < 0.01 && this.voice.pause(), seconds * 1500);
  }

  dispose() {
    this.voice.pause();
    void this.ctx.close();
  }
}
