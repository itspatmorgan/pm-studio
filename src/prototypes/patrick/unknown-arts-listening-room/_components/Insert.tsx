import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import portrait from '../assets/patrick.jpg';
import signature from '../assets/patrick-signature.webp';
import { still } from '../_lib/gl';
import { Icon } from './Icon';
import { Strip } from './Strip';
import css from './insert.module.css';

type Props = {
  strip: RefObject<HTMLElement | null>;
  /** The documents about how it was made, and where everything in it came from. */
  howItWasMade: string;
  sources: string;
  onClose(): void;
};
const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

/** What belongs to every record alike. Anything that belongs to one is on the back of its sleeve (`notes` in _data/records.ts). */
const SHARED: [string, ReactNode][] = [
  [
    'Pictures',
    <>
      The room and the sleeves were painted by <Out href="https://deepmind.google/models/nano-banana/">Nano Banana 3</Out>. The light, water, rain and shadows are drawn live, in code.
    </>,
  ],
  ['Player', 'Inspired by the wall-mounted stereo Dieter Rams designed for Braun.'],
  [
    'Films',
    <>
      Public domain, mostly from the <Out href="https://archive.org/details/prelinger">Prelinger Archives</Out>.
    </>,
  ],
  [
    'Between records',
    <>
      A <Out href="https://archive.org/details/aporee_26981_72131">hall in the Kunsthistorisches Museum</Out>, Vienna, recorded by raphaelr. Public domain.
    </>,
  ],
  [
    'Type',
    <>
      <Out href="https://fonts.google.com/specimen/Newsreader">Newsreader</Out> and <Out href="https://vercel.com/font">Geist</Out>
    </>,
  ],
  [
    'Code',
    <>
      <Out href="https://www.anthropic.com/claude/opus">Claude Opus 5.6</Out>, in React, WebGL and Web Audio
    </>,
  ],
  [
    'Made in',
    <>
      <Out href="https://itspatmorgan.com/design-studio">Design Studio</Out> and <Out href="https://claude.com/product/claude-code">Claude Code</Out>
    </>,
  ],
];

/** The sheet that comes with the records: a note from Patrick, and what the whole room is made of. */
export function Insert({ strip, howItWasMade, sources, onClose }: Props) {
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
      aria-labelledby="insert-title"
      data-leaving={leaving || undefined}
      onKeyDown={event => {
        event.stopPropagation();
        if (event.key === 'Escape') close();
      }}
      onClick={event => event.target === event.currentTarget && close()}
    >
      <div ref={page} className={css.page} tabIndex={-1}>
        <div className={css.note}>
          <h2 id="insert-title">Welcome to the room</h2>
          <img className={css.portrait} src={portrait} alt="Patrick Morgan" width="480" height="480" draggable={false} />
          <p>Hello friend,</p>
          <p>This started with one song and a question: if I did an art exhibit of my music, how would I do it?</p>
          <p>I wanted a room you could settle into. Put on a record and the room changes with it. Open the mix and you conduct them both.</p>
          <p>Make yourself at home.</p>
          <img className={css.signature} src={signature} alt="Patrick" width="382" height="188" draggable={false} />
        </div>
        <div className={css.made}>
          <dl>
            {SHARED.map(([what, made]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{made}</dd>
              </div>
            ))}
            <div>
              <dt>More</dt>
              <dd>
                <Out href={howItWasMade}>How it was made</Out> and <Out href={sources}>every source</Out>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <Strip place={strip} label="About the room">
        <button type="button" onClick={close}>
          <Icon of="close" />
          <span>Close</span>
        </button>
      </Strip>
    </div>
  );
}
