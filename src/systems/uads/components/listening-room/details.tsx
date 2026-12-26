import { useEffect, useRef, useState, type CSSProperties } from 'react';
import painting from '../../assets/images/listening-room/layer-painting.webp';
import sea from '../../assets/images/listening-room/layer-sea.webp';
import light from '../../assets/images/listening-room/layer-light.webp';
import candles from '../../assets/images/listening-room/layer-candles.webp';
import film from '../../assets/images/listening-room/layer-film.webp';
import drums from '../../assets/images/listening-room/part-drums.webp';
import horns from '../../assets/images/listening-room/part-horns.webp';
import piano from '../../assets/images/listening-room/part-piano.webp';
import strings from '../../assets/images/listening-room/part-strings.webp';
import flight from '../../assets/images/listening-room/flight.mp4';
import flightStill from '../../assets/images/listening-room/flight.webp';
import { dots } from '../figure';
import { Loop } from '../film';
import { useReduced, held } from '../theme-hooks';
import styles from './listening-room.module.css';

/** What the room is made of under the sea: the painting, then what code draws over it. */
const layers = [painting, sea, light, candles, film];

export function RoomLayers() {
  return (
    <div className={`${styles.layers} ${dots}`}>
      {layers.map((src, i) => <img key={src} src={src} alt="" loading="lazy" draggable={false} className={styles.layer} style={{ '--n': i } as CSSProperties} />)}
    </div>
  );
}

/** What each of these instruments has charge of, seen with the rest of the room turned down. */
export const roomParts = [
  { src: piano, says: 'The piano lights the candles' },
  { src: horns, says: 'The horns light the neon' },
  { src: drums, says: 'The drums bring the streetlight' },
  { src: strings, says: 'The strings make the ripples' },
];
/** How long each stays up. */
const STAYS = 2600;

/** One instrument's part of the room after another, while it's on screen. Its caption is the part's `says`. */
export function RoomParts({ part, onPart }: { part: number; onPart: (part: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || held()) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || reduced) return;
    const t = window.setTimeout(() => onPart((part + 1) % roomParts.length), STAYS);
    return () => window.clearTimeout(t);
  }, [seen, reduced, part, onPart]);
  return (
    <div ref={root} role="img" aria-label={roomParts[part].says} className="relative aspect-square bg-black">
      {roomParts.map(({ src }, i) => <img key={src} src={src} alt="" loading="lazy" data-on={i === part ? '' : undefined} className={styles.part} />)}
    </div>
  );
}

/** A record going from its sleeve to the player, filmed in the room. */
export function RecordFlight() {
  return <Loop src={flight} poster={flightStill} label="A record leaves its sleeve, crosses the room and lands on the player" className="aspect-square object-cover" />;
}
