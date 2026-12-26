import { useEffect, useRef, useState } from 'react';
import { Chips, Home, Line, NAME, Search, useSearch, type Whose } from './parts';
import { PixelGrid, roomFor } from './pixel-grid';
import { useWidth } from './use-width';
import styles from './home.module.css';

// One mark that's both. It opens as Design Studio's and turns into Patrick's, whose studio it is, and it turns to whichever
// name is pointed at, or when it's pressed.
export function Turning({ left = false }: { /** The words on the left and the mark large beside them. */ left?: boolean }) {
  const [words, setWords] = useSearch();
  const [pointed, setPointed] = useState<Whose | null>(null);
  const [rests, setRests] = useState<Whose>('studio');
  const [spot, clear] = [useRef<HTMLButtonElement>(null), useRef<HTMLDivElement>(null)];
  const width = useWidth();
  useEffect(() => {
    const t = window.setTimeout(() => setRests('patrick'), 1100);
    return () => window.clearTimeout(t);
  }, []);
  const large = left && width > 860;
  const step = large ? 16 : 12;
  const pitch = large ? (width >= 1280 ? 8 : 6) : 4;
  const whose = pointed ?? rests;
  const other = rests === 'patrick' ? 'studio' : 'patrick';
  return (
    <Home>
      <section className={`${styles.grid} ${left ? styles.beside : styles.centered}`}>
        <PixelGrid step={step} clear={clear} marks={[{ whose, spot, pitch }]} />
        {!left && <button ref={spot} type='button' className={styles.spot} style={roomFor(pitch, step)} onClick={() => setRests(other)} aria-label={labels[other]} />}
        <div ref={clear} className={styles.stack}>
          <h1 className={styles.title}>{NAME}</h1>
          <Line onPoint={setPointed} />
          <Search value={words} onChange={setWords} />
          <Chips words={words} />
        </div>
        {left && <button ref={spot} type='button' className={styles.spot} style={roomFor(pitch, step)} onClick={() => setRests(other)} aria-label={labels[other]} />}
      </section>
    </Home>
  );
}
const labels: Record<Whose, string> = { patrick: 'Turn the mark into Patrick Morgan’s', studio: 'Turn the mark into Design Studio’s' };
