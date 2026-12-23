import type { ReactNode } from 'react';
import { outlined } from '../button';
import { caption } from '../type';
import styles from './figure.module.css';

// A figure and the line under it. On the left, in italic, is what's on screen, and it changes as that does. On the right is whatever
// changes it. Nothing tells anyone what to do: a line that names what they just did is enough to show it can be done.

/** The picture, then its caption. `controls` are the parts of it there are to set. */
export function Figure({ caption: says, controls, label, className = '', children }: { caption?: ReactNode; controls?: ReactNode; label?: string; className?: string; children: ReactNode }) {
  return (
    <figure aria-label={label} className={className}>
      {children}
      {(says || controls) && <Caption controls={controls}>{says}</Caption>}
    </figure>
  );
}

/** The line under a figure, by itself. `aside` is a second line of words across from it, such as its source; on a phone it's right
 * under it, in roman, so the two don't read as one. With `spread`, a phone puts the last control across from the words, and the rest
 * share the line under them. */
export function Caption({ children, controls, aside, spread, className = '' }: { children: ReactNode; controls?: ReactNode; aside?: ReactNode; spread?: boolean; className?: string }) {
  return (
    <figcaption className={`mt-4 flex flex-wrap items-center justify-between gap-x-8 ${aside ? 'gap-y-1.5' : 'gap-y-3'} text-[14px] ${spread ? 'max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-5 max-sm:gap-y-4' : ''} ${className}`}>
      <span className={`${caption} ${spread ? 'max-sm:-order-2' : ''}`}>{children}</span>
      {aside && <span className={`${caption} max-md:not-italic`}>{aside}</span>}
      {controls && <span className={`flex flex-wrap items-center gap-x-6 gap-y-3 ${spread ? 'max-sm:contents max-sm:*:last:-order-1 max-sm:*:last:justify-self-end' : ''}`}>{controls}</span>}
    </figcaption>
  );
}

/** Square corners and a hairline. `dots` lays what's in it on the sheet's dot grid. */
export function Frame({ dots, className = '', children }: { dots?: boolean; className?: string; children?: ReactNode }) {
  return <div className={`relative border border-(--line) bg-background ${dots ? styles.dots : ''} ${className}`}>{children}</div>;
}

/** A part of a figure that's a matter of degree. */
export function Range({ name, value, min, max, step = 0.05, onChange }: { name: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3">
      <span>{name}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className={`${styles.range} w-20 max-sm:min-w-0 max-sm:flex-1 sm:w-28`} />
    </label>
  );
}

/** A part of a figure that's pressed. */
export function Press({ onClick, className = '', children }: { onClick: () => void; className?: string; children: ReactNode }) {
  return <button type="button" onClick={onClick} className={`${outlined} ${className}`}>{children}</button>;
}

/** Closer looks at the figure above them, three across, each with its own caption. On a phone the first leads and the rest go in pairs. */
export function Details({ children }: { children: ReactNode }) {
  return <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-6 max-sm:gap-x-3 max-sm:*:first:col-span-2 sm:grid-cols-3">{children}</div>;
}
export function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <figure>
      <div className="overflow-hidden border border-(--line)">{children}</div>
      <figcaption className={`${caption} mt-3`}>{name}</figcaption>
    </figure>
  );
}

/** For a figure that puts its pictures on dots itself. */
export const dots = styles.dots;
/** The dots in the corners only, for under a picture that's busy itself. */
export const corners = styles.corners;
