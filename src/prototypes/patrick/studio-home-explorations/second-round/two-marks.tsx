/** @studio-id dvtw090yz55hrvky */
import { useRef, useState, type CSSProperties } from 'react';
import { Chips, Home, Line, NAME, Search, useSearch, type Whose } from '../_components/parts';
import { PixelGrid, roomFor } from '../_components/pixel-grid';
import { useWidth } from '../_components/use-width';
import styles from '../_components/home.module.css';

// Home as it's laid out today, with the grid turned inside out: clear around the words and there at the sides, where Patrick's
// mark and Design Studio's come up out of it, in its own dots. Each fills in when its name is pointed at.
export default function TwoMarks() {
  const [words, setWords] = useSearch();
  const [pointed, setPointed] = useState<Whose | null>(null);
  const [mine, studio, clear] = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLDivElement>(null)];
  const width = useWidth();
  const step = width >= 1280 ? 12 : width >= 1100 ? 10 : 8;
  const pitch = 7;
  const room = roomFor(pitch, step);
  return (
    <Home>
      <section className={`${styles.grid} ${styles.centered}`}>
        <PixelGrid dotted step={step} clear={clear} answer={pointed} marks={[{ whose: 'patrick', spot: mine, pitch }, { whose: 'studio', spot: studio, pitch }]} />
        <div className={styles.pair} style={{ '--spot': `${room.width}px` } as CSSProperties}>
          <span ref={mine} className={styles.spot} style={room} />
          <span ref={studio} className={styles.spot} style={room} />
        </div>
        <div ref={clear} className={styles.stack}>
          <h1 className={styles.title}>{NAME}</h1>
          <Line onPoint={setPointed} />
          <Search value={words} onChange={setWords} />
          <Chips words={words} />
        </div>
      </section>
    </Home>
  );
}
