// Who made the street and why, and what it's made with.
import type { ReactNode } from 'react';
import { IconButton } from '@/systems/material/components/icon-button';
import portrait from '../assets/patrick.jpg';
import signature from '../assets/patrick-signature.webp';
import styles from './AboutSheet.module.css';

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

export function AboutSheet({ howItWasMade, onClose }: { howItWasMade: string; onClose: () => void }) {
  const colophon: [string, ReactNode][] = [
    [
      'Built with',
      <>
        Started in Google Antigravity with Gemini 4 Neon and Claude Opus 5.5. Continued in Claude Code with Opus 5.5. All of
        it inside <Out href="https://itspatmorgan.com/design-studio">Design Studio</Out>, my open-source workspace for
        prototypes.
      </>,
    ],
    ['Pictures', 'Nano Banana 3 made the houses, tiles, street sign, lamps and views. None of them is a photograph of a real place.'],
    ['Words and checks', 'For each newly built house, Gemini 3.8 Flash writes the name, caption and colors, and counts the floors.'],
    ['Interface', 'Material 3, with Google Sans and Material Symbols.'],
    ['Code', 'React, WebGL for the tile in your hand, and Web Audio. The house you design is drawn in your browser, with no AI model.'],
    [
      'Sound',
      <>
        Real recordings from Freesound, many made in Lisbon. The guitarra is cut from{' '}
        <Out href="https://freesound.org/people/lmartins/sounds/544006/">a street recording in Porto</Out> by lmartins (
        <Out href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Out>), with the noise lowered.
      </>,
    ],
  ];
  return (
    <section className={styles.about} aria-labelledby="about-title">
      <header>
        <h2 id="about-title">About the street</h2>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </header>
      <div className={styles.body}>
      <div className={styles.note}>
        <figure>
          <img src={portrait} alt="Patrick Morgan" width="480" height="480" draggable={false} />
        </figure>
        <p>Hello friend,</p>
        <p>
          I spent a few months in Portugal this past year, and like a lot of visitors, I fell for the tiles. Walk down any
          street and you’ll see them from every era and in every state of repair.
        </p>
        <p>
          I wanted to make something that felt like being there, and that gave you a playful way to explore the different
          styles, remix them and try out combinations of your own.
        </p>
        <p>
          By day I design cybersecurity products, so this was a chance to make something completely different. It was also a
          way to learn what today’s models can do, and to test my own imagination in what I asked of them.
        </p>
        <p>I hope you enjoy the walk.</p>
        <img src={signature} alt="Patrick Morgan" width="382" height="188" className={styles.signature} draggable={false} />
      </div>
      <h3>Colophon</h3>
      <dl>
        {colophon.map(([name, about]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{about}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.more}>
        <Out href={howItWasMade}>How it was made</Out>
        <Out href="https://itspatmorgan.com">itspatmorgan.com</Out>
      </p>
      </div>
    </section>
  );
}
