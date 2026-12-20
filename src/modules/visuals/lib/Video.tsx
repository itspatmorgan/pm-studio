import { useState, type SyntheticEvent } from 'react';
import { FORMATS, type FormatId } from './formats';
import { NotHere } from './NotHere';

// A finished film filling its Frame. It plays silently in a loop, like any moving visual, and shows its picture instead to
// anyone who asked for less motion. The player's own controls (sound, seeking, full screen, download) come with the
// pointer or the keyboard, so a thumbnail, a cover or a canvas shows only the film.

// The player is laid out this high and scaled up to its format, since a stage shows a big format small: controls drawn at
// the format's own size couldn't be read or pressed there.
const PLAYER = 720;

export function Video({ format, src, poster, label }: {
  format: FormatId;
  src: string;
  /** A picture of the moment that stands for it. It's also what's shown where the film's own file isn't. */
  poster?: string;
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
  if (missing && !poster) return <NotHere>This film is on the computer it was made on.</NotHere>;
  // The picture alone, with no controls for a film that can't play.
  if (missing) return <img src={poster} alt={label} style={{ display: 'block', width, height, objectFit: 'cover' }} />;
  return (
    <video
      src={src}
      poster={poster}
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
