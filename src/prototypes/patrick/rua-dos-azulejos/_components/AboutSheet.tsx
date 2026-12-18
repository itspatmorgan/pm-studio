// Who made the street and why, and what it's made with.
import type { ReactNode } from 'react';
import { IconButton } from '@/systems/material/components/icon-button';
import portrait from '../assets/patrick.jpg';
import signature from '../assets/patrick-signature.webp';
import styles from './StreetApp.module.css';

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="whitespace-nowrap text-primary hover:underline">
    {children}
  </a>
);

const CREDITS: [string, [string, string][]][] = [
  [
    'Made in',
    [
      ['Design Studio', 'https://itspatmorgan.com/design-studio'],
      ['Google Antigravity', 'https://antigravity.google'],
      ['Claude Code', 'https://claude.com/product/claude-code'],
    ],
  ],
  [
    'Code',
    [
      ['Gemini 4 Neon', 'https://deepmind.google/models/gemini/'],
      ['Claude Opus 5.5', 'https://www.anthropic.com/claude/opus'],
    ],
  ],
  ['Pictures', [['Nano Banana 3', 'https://deepmind.google/models/nano-banana/']]],
  [
    'Interface',
    [
      ['Material 3', 'https://m3.material.io'],
      ['Google Sans', 'https://fonts.google.com/specimen/Google+Sans'],
    ],
  ],
];

interface AboutSheetProps {
  howItWasMade: string;
  sources: string;
  onClose: () => void;
}

export function AboutSheet({ howItWasMade, sources, onClose }: AboutSheetProps) {
  return (
    <section aria-labelledby="about-title" className="flex max-h-[calc(100dvh-150px)] flex-col">
      <header className="flex items-center justify-between pb-2">
        <h2 id="about-title" className="text-title-large text-on-surface">
          About the street
        </h2>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </header>
      {/* Runs to the sheet's edges, so scrolling doesn't cut off the photo's shadow */}
      <div className="-mx-5 overflow-y-auto overscroll-contain px-5 pt-2 pb-1">
        <div className="flex flex-col-reverse gap-6 medium:flex-row medium:justify-between medium:gap-10">
          <div className="flex max-w-[420px] flex-col gap-3 text-body-large text-on-surface-variant">
            <p>Hello friend,</p>
            <p>
              I spent a few months in Portugal this past year and fell for its tiled streets. Houses from different centuries stand
              side by side, some freshly restored and some falling apart.
            </p>
            <p>I wanted to bring that feeling here, and give you a playful way to explore the styles and remix them.</p>
            <img src={signature} alt="Patrick" width="382" height="188" className={`mt-1 h-auto w-28 ${styles.signature}`} draggable={false} />
          </div>
          <img
            src={portrait}
            alt="Patrick Morgan"
            width="480"
            height="480"
            draggable={false}
            className="mt-1 mr-2 ml-1 size-32 shrink-0 rotate-2 self-start border-6 border-b-20 border-surface bg-surface object-cover shadow-1 box-content medium:size-48 medium:border-8 medium:border-b-28"
          />
        </div>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg bg-surface-container-high p-4 text-body-medium text-on-surface-variant">
          {CREDITS.map(([what, made]) => (
            <div key={what} className="contents">
              <dt className="text-title-small text-on-surface">{what}</dt>
              <dd>
                {made.map(([name, href], i) => (
                  <span key={name}>
                    {i > 0 && ', '}
                    <Out href={href}>{name}</Out>
                  </span>
                ))}
              </dd>
            </div>
          ))}
          <dt className="text-title-small text-on-surface">Sound</dt>
          <dd>
            <Out href="https://freesound.org">Freesound</Out>, with{' '}
            <Out href="https://freesound.org/people/ValentinSosnitskiy/sounds/568316/">guitar</Out> by ValentinSosnitskiy and{' '}
            <Out href="https://freesound.org/people/lmartins/sounds/544006/">guitarra</Out> by lmartins (
            <Out href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Out>, edited)
          </dd>
          <dt className="text-title-small text-on-surface">Weather</dt>
          <dd>
            Lisbon’s, from <Out href="https://open-meteo.com/">Open-Meteo</Out> (
            <Out href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</Out>)
          </dd>
          <dt className="text-title-small text-on-surface">More</dt>
          <dd>
            <Out href={howItWasMade}>How it was made</Out>, <Out href={sources}>tile history and sources</Out>
          </dd>
        </dl>
      </div>
    </section>
  );
}
