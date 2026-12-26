/** @studio-id fyztffm7m90fppw2 */
import { Home, LINE, NAME, Search, useSearch } from '../_components/parts';
import styles from '../_components/home.module.css';

// The opening gives its room to the work. The places are already in Studio's bar, so they aren't said twice.
export default function StraightToTheWork() {
  const [words, setWords] = useSearch();
  return (
    <Home>
      <section className={styles.short}>
        <div>
          <h1 className={styles.name}>{NAME}</h1>
          <p className={styles.says}>{LINE}</p>
        </div>
        <Search value={words} onChange={setWords} />
      </section>
    </Home>
  );
}
