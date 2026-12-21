import { useState } from 'react';
import close from '../../assets/images/portrait-close.jpg';
import cutout from '../../assets/images/portrait-cutout.webp';
import { Print } from './print';
import styles from './portrait.module.css';

// Him, printed in the page's two inks, and in his own color on a sheet of sand. They're one photo at one crop, so one sweeps in over
// the other without him moving. Pointing at it shows the other, and a press keeps that one.

export function PrintedPortrait({ alt, className = '' }: { alt: string; className?: string }) {
  const [kept, setKept] = useState(false);
  const [over, setOver] = useState(false);
  const color = kept !== over;
  return (
    <button
      type="button"
      aria-pressed={kept}
      aria-label={`${alt}. Show in color`}
      onClick={() => {
        // What's showing stays, so the pointer that's still on it has nothing more to show.
        setKept(over ? color : !kept);
        setOver(false);
      }}
      onPointerEnter={e => e.pointerType === 'mouse' && setOver(true)}
      onPointerLeave={() => setOver(false)}
      className={`relative block w-full cursor-pointer overflow-hidden ${className}`}
    >
      <Print src={close} alt="" className="absolute inset-0 size-full" />
      <span data-shown={color ? '' : undefined} className={`${styles.sweep} absolute inset-0 bg-(--stock)`}>
        <img src={cutout} alt="" className="block size-full object-cover" />
      </span>
    </button>
  );
}
