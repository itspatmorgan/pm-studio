import { useState, type SyntheticEvent } from 'react';
import { FORMATS, type FormatId } from './formats';
import { filmAt, NotHere } from './NotHere';
import type { VisualMeta } from './visual';

// A finished film filling its Frame. It plays silently in a loop, like any moving visual, and holds still for
// anyone who asked for less motion. The player's own controls (sound, seeking, full screen, download) come with the
// pointer or the keyboard, so a thumbnail, a cover or a canvas shows only the film.

// The player is laid out this high and scaled up to its format, since a stage shows a big format small: controls drawn at
// the format's own size couldn't be read or pressed there.
const PLAYER = 720;

export function Video({ format, film, still: moment = 0, label }: {
  format: FormatId;
  film: VisualMeta['film'];
  /** The moment that stands for it, in seconds: what's shown to someone who asked for less motion. */
  still?: number;
  /** What it shows, for someone who can't see it. */
  label: string;
}) {
  const { width, height } = FORMATS[format];
  const scale = height / PLAYER;
  const [controls, setControls] = useState(false);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [missing, setMissing] = useState(false);
  const show = () => setControls(true);
  const hide = (event: SyntheticEvent) => event.currentTarget !== document.activeElement && setControls(false);
  if (missing) return <NotHere>This film hasn’t been saved to the cloud yet.</NotHere>;
  return (
    <video
      src={`${filmAt(film, format)}${still ? `#t=${moment}` : ''}`}
      onError={() => setMissing(true)}
      aria-label={label}
      autoPlay={!still}
      muted
      loop
      playsInline
      tabIndex={0}
      controls={controls}
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={() => setControls(false)}
      style={{ display: 'block', width: width / scale, height: PLAYER, objectFit: 'cover', transform: `scale(${scale})`, transformOrigin: '0 0' }}
    />
  );
}
