/** @studio-id v8terf730jbhp71c */
import { Home, LINE, NAME, Rows, Search, useSearch } from '../_components/parts';
import styles from '../_components/home.module.css';

// The smallest change: the same words set as the opening of itspatmorgan.com is, on the left and large, with the places as
// ruled rows. The dot grid is the paper showing where there are no words, and Patrick's mark stands on it.
export default function OpenPaper() {
  const [words, setWords] = useSearch();
  return (
    <Home>
      <section className={styles.open}>
        <div className={styles.words}>
          <h1 className={styles.name}>{NAME}</h1>
          <p className={styles.says}>{LINE}</p>
          <Search value={words} onChange={setWords} />
          <Rows words={words} />
        </div>
        <svg viewBox='0 0 12 19' fill='currentColor' aria-hidden='true' className={styles.mark}>
          {[[0, 0], [7, 0], [0, 7], [0, 14]].map(([x, y]) => (
            <rect key={`${x} ${y}`} x={x} y={y} width='5' height='5' rx='0.6' />
          ))}
        </svg>
      </section>
    </Home>
  );
}
