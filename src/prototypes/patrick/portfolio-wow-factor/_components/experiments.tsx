import { useRef, useState } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { STUDIO } from './book';
import { Item, link } from './grid';
import { MarkItem } from './mark';

// The smaller experiments: the engine that draws every essay's art, as a sheet of what it draws, and the mark.

const stills = import.meta.glob<string>('../hosted-media/patterns/*.webp', { eager: true, import: 'default', query: '?url' });

const drawings = [
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'streamlines', seed: 42, name: 'Streamlines' },
  { pattern: 'contours', seed: 310, name: 'Contours' },
  { pattern: 'ripples', seed: 21, name: 'Ripples' },
  { pattern: 'reaction-diffusion', seed: 88, name: 'Reaction' },
  { pattern: 'field', seed: 7, name: 'Field' },
  { pattern: 'cells', seed: 130, name: 'Cells' },
] as const;

/** Eight drawings, named. Pointing at one draws it live over its still. */
function Drawings() {
  const root = useRef<HTMLUListElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [on, setOn] = useState(-1);
  return (
    <ul ref={root} className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:gap-x-5">
      {drawings.map((d, i) => (
        <li key={d.pattern} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)}>
          <p className="mb-2 text-[13px] leading-none text-muted-foreground">{d.name}</p>
          <div className="relative aspect-square overflow-hidden border border-foreground/20">
            <img src={stills[`../hosted-media/patterns/${d.pattern}-${dark ? 'dark' : 'light'}.webp`]} alt={`A ${d.name.toLowerCase()} drawing`} loading="lazy" className="absolute inset-0 size-full object-cover" />
            {on === i && !reduced && <PatternArt visual={{ pattern: d.pattern, seed: d.seed }} motion fps={30} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Experiments() {
  return (
    <>
      <Item name="Pattern Engine" figure={<Drawings />}>
        A tool I built to draw the art for my essays.{' '}
        <a href={`${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`} className={`${link} whitespace-nowrap`}>
          Draw your own ↗
        </a>
      </Item>
      <MarkItem />
    </>
  );
}
