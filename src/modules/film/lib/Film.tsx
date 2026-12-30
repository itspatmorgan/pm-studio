import { useState, type SyntheticEvent } from 'react';
import { NotHere } from './NotHere';

/** The size a film is laid out at, in CSS pixels. */
export type Size = { width: number; height: number };

// The player is laid out this high and scaled up to its size, since a big film is often shown small: controls drawn at the
// film's own size couldn't be read or pressed there.
const PLAYER = 720;

// A finished film. It plays silently in a loop, like any moving visual, and holds still for anyone who asked for less motion.
// The player's own controls (sound, seeking, full screen, download) come with the pointer or the keyboard, so a thumbnail, a
// cover or a canvas shows only the film. Until it plays, and where the film isn't, its still shows.
export function Film({ src, poster, size: { width, height }, still: moment = 0, label }: {
  /** Empty where only its still is: an earlier version's film stays on the computer that made it. */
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
    return (
      <div style={{ position: 'relative', width, height }}>
        <img src={poster} alt={label} style={{ display: 'block', width, height, objectFit: 'cover' }} />
        <p style={{ position: 'absolute', left: 24 * scale, bottom: 24 * scale, margin: 0, padding: `${8 * scale}px ${14 * scale}px`, borderRadius: 999, background: 'rgb(0 0 0 / 0.6)', color: '#fff', fontSize: 15 * scale, lineHeight: 1.3 }}>Earlier version, kept as a still</p>
      </div>
    );
  if (missing || !src) return <NotHere>This film can’t be played here yet.</NotHere>;
  return (
    <video
      poster={poster}
      src={`${src}${still ? `#t=${moment}` : ''}`}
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
