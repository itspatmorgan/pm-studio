/** Further out than this and the film goes straight to its place, as when you move along the song. */
const JUMP = 0.7;
/** How long a jump is given to land before another is tried, in milliseconds. */
const LANDS = 1200;

/**
 * Keeps a film in step with its song. The film runs by itself, and when it slips it runs a touch faster or slower until
 * it is back, which nobody sees. Moving it to its place every time would show as a stutter.
 */
export function projectorist() {
  let jumped = -Infinity;
  let asked = false;
  let easing = false;
  return (film: HTMLVideoElement, to: number, held: boolean, now: number) => {
    // A film that has just been changed for another stops, whatever it was told before. So it is asked again.
    if (!held && film.paused && !film.ended && !asked) {
      asked = true;
      void film
        .play()
        .catch(() => {})
        .finally(() => (asked = false));
    }
    if (film.seeking) return;
    const late = to - film.currentTime;
    if (Math.abs(late) > JUMP) {
      if (now - jumped < LANDS) return;
      jumped = now;
      film.currentTime = to;
      return;
    }
    if (Math.abs(late) > 0.07) easing = true;
    else if (Math.abs(late) < 0.015) easing = false;
    const rate = easing ? 1 + Math.sign(late) * Math.min(0.08, 0.02 + Math.abs(late) * 0.12) : 1;
    if (Math.abs(film.playbackRate - rate) > 0.004) film.playbackRate = rate;
  };
}
