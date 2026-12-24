// A recording as a row of heights to draw: its loudest moment in each twentieth of a second.
export const BIN = 0.05;
const known = new Map<string, Promise<Float32Array>>();

export function peaksOf(url: string) {
  let peaks = known.get(url);
  if (!peaks) {
    peaks = fetch(url)
      .then(found => found.arrayBuffer())
      // Only to read the file: nothing is played through it.
      .then(data => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
      .then(buffer => {
        const per = Math.floor(buffer.sampleRate * BIN);
        const out = new Float32Array(Math.ceil(buffer.length / per));
        for (let side = 0; side < buffer.numberOfChannels; side++) {
          const data = buffer.getChannelData(side);
          for (let i = 0; i < data.length; i++) {
            const v = Math.abs(data[i]!);
            const bin = (i / per) | 0;
            if (v > out[bin]!) out[bin] = v;
          }
        }
        return out;
      });
    peaks.catch(() => known.delete(url));
    known.set(url, peaks);
  }
  return peaks;
}
