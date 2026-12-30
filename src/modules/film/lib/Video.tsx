import { useState, type SyntheticEvent } from 'react';
import { NotHere } from './NotHere';

/** The size a video is laid out at, in CSS pixels. */
export type Size = { width: number; height: number };

// The player is laid out this high and scaled up to its size, since a big video is often shown small: controls drawn at the
// video's own size couldn't be read or pressed there.
const PLAYER = 720;

// A finished video. It plays silently in a loop, like any moving visual, and holds still for anyone who asked for less motion.
// The player's own controls (sound, seeking, full screen, download) come with the pointer or the keyboard, so a thumbnail, a
// cover or a canvas shows only the video. Until it plays, and where the video isn't, its still shows.
export function Video({ src, poster, size: { width, height }, still: moment = 0, label }: {
  /** Empty where only its still is: an earlier version's video stays on the computer that made it. */
  src: string;
  /** The picture of its still moment. */
  poster?: string;
  size: Size;
  /** The moment that stands for it, in seconds: what's shown to someone who asked for less motion. */
  still?: number;
  /** What it shows, for someone who can't see it. */
  label: string;
}) {
  const scale = height / PLAYER;
  const [controls, setControls] = useState(false);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [missing, setMissing] = useState(false);
  const show = () => setControls(true);
  const hide = (event: SyntheticEvent) => event.currentTarget !== document.activeElement && setControls(false);
  if (poster && (missing || !src))
    return <img src={poster} alt={label} title='Earlier version, shown as a still' style={{ display: 'block', width, height, objectFit: 'cover' }} />;
  if (missing || !src) return <NotHere>This video can’t be played here yet.</NotHere>;
  return (
    <video
      poster={poster}
      src={`${src}${still && !poster ? `#t=${moment}` : ''}`}
      preload={still && poster ? 'none' : undefined}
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
