/** @studio-id ka1cw46g0wkvxj8k */
import { Frame, defineVisual } from '@module/visuals';
import dusk from '../assets/street-dusk.webp';
import golden from '../assets/street-golden.webp';
import styles from '../_components/walk.module.css';

// Rua dos Azulejos, featured: the street itself, as the prototype draws it, walked slowly from its sign. The first house
// was designed on the street. The light follows the theme: late sun, or after dark with the lamps lit.
export const visual = defineVisual({ format: 'board-wide', loop: { seconds: 64 }, still: 1, status: 'selected', live: 'Featured, on this studio’s Home' });

/** The pictures are 3800 by 1260, twice the size they're shown. */
const PICTURE = 'block h-[630px] w-[1900px] max-w-none';

export default function TheStreet() {
  return (
    <Frame format={visual.format}>
      <div className={styles.walk} role="img" aria-label="Rua dos Azulejos: a Lisbon street of tiled houses, beginning at a hand-painted tile sign">
        <img src={golden} alt="" className={`${PICTURE} dark:hidden`} draggable={false} />
        <img src={dusk} alt="" className={`${PICTURE} hidden dark:block`} draggable={false} />
      </div>
    </Frame>
  );
}
