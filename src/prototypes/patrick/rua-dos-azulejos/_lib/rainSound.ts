// The rain, made here rather than recorded, like the rest of the street's weather: a steady fall on stone and glass, one
// long loop. Nothing that rings or plops: drops with a note of their own sounded made, not heard.

/** Two channels of samples. */
export type Stereo = readonly [Float32Array, Float32Array];

/**
 * The rain's loop, at this sample rate. Everything it uses is inside it, since it's also sent to a worker as its
 * own source text: making the rain takes a tenth of a second, which the page would feel.
 */
export function rainSamples(sampleRate: number): Stereo {
  /** Seconds in the loop, long enough that its swells and hard drops aren't heard coming round again. */
  const FALL_SECONDS = 19;

  /** As loud as the street's beds, which are about -32 dB. */
  const FALL_RMS = 10 ** (-31 / 20);

  function seeded(seed: number) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** A one-pole filter's coefficient for a cutoff, at this sample rate. */
  const pole = (hz: number, sampleRate: number) => 1 - Math.exp((-2 * Math.PI * hz) / sampleRate);

  /**
   * The steady fall: a hiss of countless far drops, filtered to the band rain sits in and swelling slowly with the wind,
   * and over it the near drops, each a tick of a few milliseconds.
   */
  function fall(sampleRate: number) {
    const random = seeded(11);
    const length = Math.round(sampleRate * FALL_SECONDS);
    const buffer = [new Float32Array(length), new Float32Array(length)] as const;
    const high = pole(650, sampleRate);
    const low = pole(5200, sampleRate);
    const softer = pole(9000, sampleRate);
    for (let side = 0; side < 2; side++) {
      const data = buffer[side]!;
      // Twice round, so the filters start the loop where they end it, and it has no seam.
      let slow = 0;
      let lowState = 0;
      let softState = 0;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < length; i++) {
          const noise = random() * 2 - 1;
          slow += high * (noise - slow);
          const hiss = noise - slow;
          lowState += low * (hiss - lowState);
          softState += softer * (lowState - softState);
          if (pass === 1) {
            const wind = 1 + 0.14 * Math.sin((2 * Math.PI * 2 * i) / length + side) + 0.08 * Math.sin((2 * Math.PI * 5 * i) / length + 1.3 * side);
            data[i] = softState * wind;
          }
        }
      }
      // Near drops: ticks of a few milliseconds, most faint, a few hard.
      for (let k = 0; k < 650 * FALL_SECONDS; k++) {
        const at = Math.floor(random() * length);
        const span = Math.floor(sampleRate * (0.0008 + random() * 0.004));
        const amount = 0.9 * Math.min(3, -Math.log(random() + 1e-9)) ** 1.4;
        let last = 0;
        for (let j = 0; j < span; j++) {
          const noise = random() * 2 - 1;
          data[(at + j) % length]! += amount * Math.exp((-4 * j) / span) * (noise - last) * 0.5;
          last = noise;
        }
      }
    }
    scale(buffer, rms => FALL_RMS / rms);
    return buffer;
  }

  function scale(buffer: Stereo, by: (rms: number, peak: number) => number) {
    let sum = 0;
    let peak = 0;
    for (const data of buffer) {
      for (const sample of data) {
        sum += sample * sample;
        peak = Math.max(peak, Math.abs(sample));
      }
    }
    const factor = by(Math.sqrt(sum / (buffer[0].length * 2)), peak);
    for (const data of buffer) {
      for (let i = 0; i < data.length; i++) data[i] = Math.max(-0.95, Math.min(0.95, data[i]! * factor));
    }
  }

  return fall(sampleRate);
}

/** The rain's loop, made in a worker so the street never waits on it, or here if it can't. */
export async function rainSound(ctx: BaseAudioContext) {
  const made = await new Promise<Stereo>(done => {
    try {
      const source = `self.onmessage = event => {
        const made = (${rainSamples.toString()})(event.data);
        self.postMessage(made, [made[0].buffer, made[1].buffer]);
      };`;
      const address = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      const worker = new Worker(address);
      URL.revokeObjectURL(address);
      worker.onmessage = event => {
        worker.terminate();
        done(event.data);
      };
      worker.onerror = () => {
        worker.terminate();
        done(rainSamples(ctx.sampleRate));
      };
      worker.postMessage(ctx.sampleRate);
    } catch {
      done(rainSamples(ctx.sampleRate));
    }
  });
  const buffer = ([left, right]: Stereo) => {
    const audio = new AudioBuffer({ numberOfChannels: 2, length: left.length, sampleRate: ctx.sampleRate });
    audio.copyToChannel(left as Float32Array<ArrayBuffer>, 0);
    audio.copyToChannel(right as Float32Array<ArrayBuffer>, 1);
    return audio;
  };
  return buffer(made);
}
