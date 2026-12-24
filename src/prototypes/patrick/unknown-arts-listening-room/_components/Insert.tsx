import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Cast } from '@/systems/uads/components/hatch';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { Signature } from '@/systems/uads/components/signature';
import { body, link, listed, name, Out, statement } from '@/systems/uads/components/type';
import { still } from '../_lib/gl';
import { Square } from './Strip';
import css from './insert.module.css';

type Props = {
  /** The documents about how it was made, and where everything in it came from. */
  howItWasMade: string;
  sources: string;
  onClose(): void;
};
const To = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={link}>
    {children}
  </a>
);

/** What belongs to every record alike. Anything that belongs to one is on the back of its sleeve (`notes` in _data/records.ts). */
const SHARED: [string, ReactNode][] = [
  ['The music', 'Mine, played from its separate parts, so each fader moves a real instrument.'],
  [
    'The room',
    <>
      A painting by <To href="https://deepmind.google/models/nano-banana/">Nano Banana 3</To>, as are the sleeves. The light, water and shadows are drawn over it in code.
    </>,
  ],
  ['The player', 'After the wall-mounted stereo Dieter Rams designed for Braun.'],
  [
    'The films',
    <>
      Public domain, mostly from the <To href="https://archive.org/details/prelinger">Prelinger Archives</To>, cut to each song.
    </>,
  ],
  [
    'The hush',
    <>
      Between records, <To href="https://archive.org/details/aporee_26981_72131">a museum hall in Vienna</To>, recorded by raphaelr.
    </>,
  ],
  [
    'The code',
    <>
      React, WebGL and Web Audio. I built it in <To href="https://itspatmorgan.com/design-studio">Design Studio</To> with <To href="https://claude.com/product/claude-code">Claude Code</To> and Opus 5.6.
    </>,
  ],
  [
    'The type',
    <>
      <To href="https://fonts.google.com/specimen/Newsreader">Newsreader</To> and <To href="https://vercel.com/font">Geist</To>.
    </>,
  ],
];

/** The sheet that comes with the records: a letter from Patrick, and what the whole room is made of. */
export function Insert({ howItWasMade, sources, onClose }: Props) {
  const [leaving, setLeaving] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const going = useRef(0);
  useEffect(() => {
    page.current?.focus({ preventScroll: true });
    return () => window.clearTimeout(going.current);
  }, []);
  const close = () => {
    if (leaving) return;
    setLeaving(true);
    going.current = window.setTimeout(onClose, still() ? 0 : 320);
  };
  return (
    <div
      className={css.insert}
      role="dialog"
      aria-modal="true"
      aria-labelledby="insert-title"
      data-leaving={leaving || undefined}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'Escape') close();
      }}
      onClick={event => event.target === event.currentTarget && close()}
    >
      <div className={css.sheet}>
        <div ref={page} className={css.page} tabIndex={-1}>
          <div className={css.letter}>
            <h2 id="insert-title" className={`${statement} ${css.question}`}>
              If I did an art exhibit of my music, how would I do it?
            </h2>
            <p>
              I started with one song, <em>Ocean of Memories</em>, and a radio to play it on. It worked, but it was a bit of a downer. All you could do was turn it on.
            </p>
            <p>So I gave the music a room. Each record brings its own light and its own film, and each instrument holds up part of the room. Turn down the piano in that first song and the candles go down with it.</p>
            <p>You’re the conductor, and the room is part of the orchestra.</p>
            <div className={css.signed}>
              <div className={css.portrait}>
                <Cast hatch="cross" />
                <div className={css.print}>
                  <PrintedPortrait alt="Patrick Morgan" className="aspect-square" />
                </div>
              </div>
              <Signature />
            </div>
          </div>
          <div className={css.made}>
            <h3 className={name}>What it’s made of</h3>
            <dl>
              {SHARED.map(([what, made]) => (
                <div key={what}>
                  <dt className={listed}>{what}</dt>
                  <dd className={body}>{made}</dd>
                </div>
              ))}
            </dl>
            <p className={css.more}>
              {(
                [
                  ['How it was made', howItWasMade],
                  ['Every source', sources],
                ] as const
              ).map(([what, href]) => (
                <a key={what} href={href} target="_blank" rel="noreferrer" className={`${link} inline-flex items-center gap-1`}>
                  {what} <Out />
                </a>
              ))}
            </p>
          </div>
        </div>
        <Square of="close" label="Close" className={css.close} onClick={close} />
      </div>
    </div>
  );
}
