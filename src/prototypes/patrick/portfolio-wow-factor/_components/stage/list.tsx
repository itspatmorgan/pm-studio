import type { CSSProperties } from 'react';
import { Logo } from '@/systems/website/components/logo';
import portrait from '../../assets/about/portrait.jpg';
import { serif } from '../book';
import { ThemeToggle } from '../chrome';
import { hero } from '../content';
import { link } from '../grid';
import { Portrait } from '../portrait';
import wow from '../wow.module.css';
import { Cast, hatchOf } from './hatch';
import { films } from './films';
import { desk, pieces, ways } from './pieces';
import { Fit } from './scenes';

// The same things on a phone: one under another, as large as it allows, each a press from its film. The desk's play needs a
// pointer and room, so it stays on the desk.

const order = ['sublime-agents', 'design-studio', 'query-language', 'expansion', 'studio', 'rua', 'patterns', 'writing', 'mark', 'principles'];
const press = 'absolute inset-0 cursor-pointer outline-offset-4';
const small = { w: 203, h: 338 };

export function List({ onOpen, hidden, button }: { onOpen: (film: string) => void; hidden: boolean; button: (id: string, el: HTMLButtonElement | null) => void }) {
  return (
    <main inert={hidden} className="absolute inset-0 overflow-y-auto overscroll-contain" style={{ '--z': 1 } as CSSProperties}>
      <div className="mx-auto max-w-[44rem] px-5 pt-5 pb-14">
        <div className="flex items-center justify-between">
          <Logo className="size-8" />
          <ThemeToggle className="-mr-2 size-11" />
        </div>
        <div className="relative mt-7 flex items-end justify-between gap-5">
          <h1 className={serif}>
            <span className="block text-[clamp(2.75rem,13vw,4.5rem)] leading-[0.92] font-[380] tracking-[-0.025em]">Patrick Morgan</span>
            <span className="mt-3 block text-[1.1875rem] leading-tight text-muted-foreground italic">A staff product designer {hero.headlineTail}</span>
          </h1>
          <div className={`${wow.frame} w-[104px] shrink-0`} inert>
            <Portrait src={portrait} alt="" className="aspect-[4/5]" />
          </div>
          <button type="button" ref={el => button('portrait', el)} onClick={() => onOpen('portrait')} aria-label="Open: Patrick Morgan" className={press} />
        </div>
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8">
          {order.map(id => {
            const p = pieces.find(x => x.id === id);
            const film = films.find(f => f.id === id);
            const half = id === 'writing' || id === 'mark';
            const at = half ? small : desk.places[id];
            if (!p || !film) return null;
            const h = (at.h * (half ? small.w : p.native)) / at.w;
            return (
              <li key={id} className={`relative ${half ? '' : 'col-span-2'}`}>
                <div className="relative">
                <Cast hatch={hatchOf(id)} />
                <div inert className={`relative w-full ${p.bare ? '' : `${wow.frame} overflow-hidden bg-background`}`} style={{ aspectRatio: `${at.w} / ${at.h}` }}>
                    <Fit w={half ? small.w : p.native} h={h}>
                      {p.show(false, null)}
                    </Fit>
                </div>
                </div>
                  <span className={`${serif} mt-5 block text-[1.25rem] leading-tight`}>{film.name}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-pretty text-muted-foreground">{film.says}</span>
                <button type="button" ref={el => button(id, el)} onClick={() => onOpen(id)} aria-label={`Open: ${film.name}`} className={press} />
              </li>
            );
          })}
        </ul>
        <ul className={`${serif} mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-foreground/20 pt-5 text-[1.25rem]`}>
          {ways.map(([name, href]) => (
            <li key={name}>
              <a href={href} className={link} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
