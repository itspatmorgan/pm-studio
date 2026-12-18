// The rain, made here rather than recorded, like the rest of the street's weather: a steady fall on stone and glass,
// and now and then a drip from a gutter. Two loops of different lengths, so together they don't repeat for minutes.

/** Two channels of samples. */
export type Stereo = readonly [Float32Array, Float32Array];

/**
 * The rain's two loops, at this sample rate. Everything it uses is inside it, since it's also sent to a worker as its
 * own source text: making the rain takes a tenth of a second, which the page would feel.
 */
export function rainSamples(sampleRate: number): { fall: Stereo; drips: Stereo } {
  /** Seconds in each loop. Lengths with nothing in common, so the two seldom line up. */
  const FALL_SECONDS = 11;
  const DRIPS_SECONDS = 17;

  /** The fall as loud as the street's beds, which are about -32 dB; drips stand out a little above it. */
  const FALL_RMS = 10 ** (-31 / 20);
  const DRIP_PEAK = 10 ** (-15 / 20);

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
   * and over it the near drops, each a tick of a few milliseconds, with now and then one that rings as it lands.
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
      // A few ring as they land, a small bubble's note rising as it closes.
      for (let k = 0; k < 4 * FALL_SECONDS; k++) {
        const at = Math.floor(random() * length);
        const from = 1600 + random() * 2600;
        const span = Math.floor(sampleRate * 0.035);
        const amount = 0.35 * random();
        let phase = 0;
        for (let j = 0; j < span; j++) {
          phase += (2 * Math.PI * from * (1 + (0.35 * j) / span)) / sampleRate;
          const shape = Math.exp(-j / (0.007 * sampleRate)) * (1 - Math.exp(-j / (0.0005 * sampleRate)));
          data[(at + j) % length]! += amount * shape * Math.sin(phase);
        }
      }
    }
    scale(buffer, rms => FALL_RMS / rms);
    return buffer;
  }

  /** Drips from the gutters and the balconies: a drop's plop, somewhere along the street, every second or so. */
  function drips(sampleRate: number) {
    const random = seeded(17);
    const length = Math.round(sampleRate * DRIPS_SECONDS);
    const buffer = [new Float32Array(length), new Float32Array(length)] as const;
    const [left, right] = buffer;
    const count = Math.round(0.9 * DRIPS_SECONDS);
    for (let k = 0; k < count; k++) {
      const at = Math.floor(((k + random() * 0.8) / count) * length);
      const across = 0.12 + random() * 0.76;
      const [toLeft, toRight] = [Math.cos((across * Math.PI) / 2), Math.sin((across * Math.PI) / 2)];
      const from = 480 + random() * 720;
      const amount = 0.5 + random() * 0.5;
      const span = Math.floor(sampleRate * 0.18);
      let phase = 0;
      let last = 0;
      for (let j = 0; j < span; j++) {
        const t = j / sampleRate;
        phase += (2 * Math.PI * from * (1 + 0.6 * Math.min(1, t / 0.025))) / sampleRate;
        const plop = Math.exp(-t / 0.035) * (1 - Math.exp(-t / 0.0008)) * Math.sin(phase);
        const noise = random() * 2 - 1;
        const splash = t < 0.012 ? Math.exp(-t / 0.003) * (noise - last) * 0.25 : 0;
        last = noise;
        const sample = amount * (plop + splash);
        left[(at + j) % length]! += sample * toLeft;
        right[(at + j) % length]! += sample * toRight;
      }
    }
    scale(buffer, (_, peak) => DRIP_PEAK / peak);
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

  return { fall: fall(sampleRate), drips: drips(sampleRate) };
}

/** The rain's two loops, made in a worker so the street never waits on them, or here if it can't. */
export async function rainSound(ctx: BaseAudioContext) {
  const made = await new Promise<{ fall: Stereo; drips: Stereo }>(done => {
    try {
      const source = `self.onmessage = event => {
        const made = (${rainSamples.toString()})(event.data);
        self.postMessage(made, [made.fall[0].buffer, made.fall[1].buffer, made.drips[0].buffer, made.drips[1].buffer]);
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
  return { fall: buffer(made.fall), drips: buffer(made.drips) };
}
