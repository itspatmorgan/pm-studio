import { projects } from './reels';
import { Reel } from './reel';
import styles from './wow.module.css';

// The work: one large picture per project, one after another, down the page. Each is as wide as the window allows
// while still fitting in it whole, so there's only ever one thing to look at.

export function WorkReels() {
  return (
    <ol className={`${styles.workColumn} flex flex-col gap-20 md:gap-32`}>
      {projects.map(p => (
        <li key={p.slug}>
          <Reel project={p} />
        </li>
      ))}
    </ol>
  );
}
