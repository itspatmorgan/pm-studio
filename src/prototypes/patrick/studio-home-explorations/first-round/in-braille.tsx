/** @studio-id csfc34615abpjjq8 */
import { useEffect, useRef, useState } from 'react';
import { COLS, NAME as WRITTEN, ROWS } from '../_components/braille';
import { BrailleField } from '../_components/braille-field';
import { Home, LINE, NAME, Rows, Search, useSearch } from '../_components/parts';
import styles from '../_components/home.module.css';

// The dot grid is braille, as both logos are. At rest it says the studio's name, which begins its first line with
// Patrick's mark and its last with Design Studio's. It says whatever is typed in the search, and names a place as it's pointed at.
export default function InBraille() {
  const [words, setWords] = useSearch();
  const [pointed, setPointed] = useState<string | null>(null);
  const block = useRef<HTMLDivElement>(null);
  const pitch = usePitch();
  const typed = /[a-z]/i.test(words) ? words : null;
  return (
    <Home>
      <section className={styles.braille}>
        <BrailleField words={typed ?? pointed ?? WRITTEN} block={block} pitch={pitch} />
        <div className={styles.words}>
          <h1 className={styles.name}>{NAME}</h1>
          <p className={styles.says}>{LINE}</p>
          <Search value={words} onChange={setWords} />
          <Rows words={words} onPoint={setPointed} />
        </div>
        <div ref={block} style={{ width: COLS * pitch, height: ROWS * pitch }} />
      </section>
    </Home>
  );
}

/** How far apart its pixels are, from the room there is for them. */
function usePitch() {
  const at = () => (window.innerWidth <= 860 ? 16 : Math.max(28, Math.min(48, Math.round(window.innerWidth / 72) * 2)));
  const [pitch, setPitch] = useState(at);
  useEffect(() => {
    const read = () => setPitch(at());
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  return pitch;
}
