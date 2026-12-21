import type { ReactNode } from 'react';
import { Caption } from '../figure';
import styles from './prose.module.css';

// Anything that's read from top to bottom: an essay, a letter, a note. Its type and its width are one setting, so they can't drift apart.

/** Words to be read, as plain HTML, with nothing to add to it. It sets its own width, `--prose`, in the middle of where it's put. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className={styles.prose}>{children}</div>;
}

/** A picture among the words. Its caption is what the alt text can't be: what he'd say of it. */
export function Plate({ src, alt, caption: says, width, height }: { src: string; alt: string; caption?: ReactNode; width: number; height: number }) {
  return (
    <figure>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      {says && <Caption>{says}</Caption>}
    </figure>
  );
}
