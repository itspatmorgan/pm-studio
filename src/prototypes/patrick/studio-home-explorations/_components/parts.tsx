import { useState, type ReactNode } from 'react';
import { BookOpen01Icon, CursorInWindowIcon, Shapes01Icon, HugeiconsIcon } from '@/systems/uads/libraries/icons';
import roomDark from '../assets/room-dark.webp';
import roomLight from '../assets/room-light.webp';
import streetDark from '../assets/street-dark.webp';
import streetLight from '../assets/street-light.webp';
import styles from './home.module.css';

// What every version of Home has: the name and line from the studio's settings, a search, the three places, and the
// first row of Featured, as pictures of the real one, so each is judged with what comes under it.

export const NAME = 'PM Studio';
export const LINE = 'Where Patrick Morgan designs and builds, made with Design Studio';
export const places = [
  { name: 'Prototypes', says: 'The work, ready to use', to: '/prototypes', written: 'prototypes' },
  { name: 'Systems', says: 'The parts it’s made from', to: '/systems', written: 'systems' },
  { name: 'Documentation', says: 'How the studio works', to: '/documentation', written: 'docs' },
];
const work = [
  ['Rua dos Azulejos', 'fjyyzgfcb0h6dd6e'],
  ['Unknown Arts Listening Room', 'e7e8p5tfv5qac5f4'],
  ['Design Studio', 's4nw56wgamxh2n3k'],
  ['itspatmorgan.com', 'q7s1y5bs2efbmad8'],
  ['Pattern Engine', 'vjwrvf5t8z1cbwy3'],
  ['50 principles for makers', 'z8h2z669qza76t6w'],
  ['Pixel Mark', 'kxbw5ptd7sw2ttb8'],
  ['Tide', '6amv31b85f0mv878'],
].map(([name, id]) => ({ name: name!, says: 'Prototype', to: `/prototypes/${id}` }));

/** The places, or what matches once something's typed. */
export const found = (words: string) => {
  const q = words.trim().toLowerCase();
  return q ? [...places, ...work].filter(i => i.name.toLowerCase().includes(q)).slice(0, 3) : places;
};

export function Search({ value, onChange, className = '' }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`${styles.search} ${className}`}>
      <svg viewBox='0 0 16 16' width='16' height='16' fill='none' stroke='currentColor' strokeWidth='1.4' strokeLinecap='round' aria-hidden='true'>
        <circle cx='7' cy='7' r='4.75' />
        <path d='m10.6 10.6 3 3' />
      </svg>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder='Search the studio' aria-label='Search the studio' autoComplete='off' spellCheck={false} />
    </label>
  );
}

/** Ruled rows, as in the introduction on itspatmorgan.com. */
export function Rows({ words, onPoint }: { words: string; onPoint?: (written: string | null) => void }) {
  const rows = found(words);
  return (
    <ul className={styles.rows}>
      {rows.map(row => {
        const written = places.find(p => p.name === row.name)?.written ?? null;
        return (
          <li key={row.name}>
            <a href={row.to} target='_top' onPointerEnter={() => onPoint?.(written)} onPointerLeave={() => onPoint?.(null)} onFocus={() => onPoint?.(written)} onBlur={() => onPoint?.(null)}>
              <span>{row.name}</span>
              <span>{row.says}</span>
            </a>
          </li>
        );
      })}
      {!rows.length && <li className={styles.none}>Nothing in the studio by that name</li>}
    </ul>
  );
}

const icons = { Prototypes: CursorInWindowIcon, Systems: Shapes01Icon, Documentation: BookOpen01Icon } as const;
/** The places as Home has them today, or what matches once something's typed. */
export function Chips({ words }: { words: string }) {
  const chips = found(words);
  return (
    <nav aria-label='Sections' className={styles.chips}>
      {chips.map(chip => (
        <a key={chip.name} href={chip.to} target='_top'>
          {chip.name in icons && <HugeiconsIcon icon={icons[chip.name as keyof typeof icons]} size={14} />}
          {chip.name}
        </a>
      ))}
      {!chips.length && <p>Nothing in the studio by that name</p>}
    </nav>
  );
}

export type Whose = 'patrick' | 'studio';
/** The studio's line, with each name a way to who it is. Pointing at one says whose mark to answer with. */
export function Line({ onPoint }: { onPoint: (whose: Whose | null) => void }) {
  const name = (whose: Whose, says: string, to: string) => (
    <a href={to} target='_top' onPointerEnter={() => onPoint(whose)} onPointerLeave={() => onPoint(null)} onFocus={() => onPoint(whose)} onBlur={() => onPoint(null)}>
      {says}
    </a>
  );
  return (
    <p className={styles.line}>
      Where {name('patrick', 'Patrick Morgan', 'https://itspatmorgan.com')} designs and builds, made with {name('studio', 'Design Studio', 'https://itspatmorgan.com/design-studio')}
    </p>
  );
}

export function Home({ children }: { children: ReactNode }) {
  return (
    <main className={styles.home}>
      {children}
      <section className={styles.featured}>
        <h2>Featured</h2>
        <div>
          <Tile name='Rua dos Azulejos' light={streetLight} dark={streetDark} shape={748 / 393} />
          <Tile name='Unknown Arts Listening Room' light={roomLight} dark={roomDark} shape={628 / 393} />
        </div>
      </section>
    </main>
  );
}

function Tile({ name, light, dark, shape }: { name: string; light: string; dark: string; shape: number }) {
  return (
    <figure style={{ flexGrow: shape, aspectRatio: shape }}>
      <img src={light} alt={name} className={styles.light} />
      <img src={dark} alt='' className={styles.dark} />
    </figure>
  );
}

export const useSearch = () => useState('');
