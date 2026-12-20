/** @studio-id 52be7vrpd6jrf52x */
import { useLayoutEffect, useRef, useState } from 'react';
import { choice, outlined } from '@/systems/paper/components/button';
import { body, name, small } from '@/systems/paper/components/type';
import { Sheet } from '../_components/sheet';

// Both modes side by side. The values are read from the theme, so they're always the ones in use.

const inks = [
  { token: '--background', is: 'Page', says: 'The paper. Nothing else is this large.' },
  { token: '--foreground', is: 'Words', says: 'Titles, names and reading text.' },
  { token: '--muted-foreground', is: 'Quieter words', says: 'Descriptions, dates and captions.' },
  { token: '--pen', is: 'Drawings', says: 'Every drawn line. Brown on paper, sand at night.' },
  { token: '--stock', is: 'Sand', says: 'A surface, for the one thing picked out.' },
  { token: '--line', is: 'Hairline', says: 'The words’ ink at 20%: frames, rules, controls.' },
];

function Swatch({ token, is, says }: (typeof inks)[number]) {
  const chip = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState('');
  useLayoutEffect(() => {
    if (chip.current) setValue(getComputedStyle(chip.current).getPropertyValue(token).trim());
  }, [token]);
  return (
    <li className="flex items-center gap-6 border-t border-(--line) py-5">
      <div ref={chip} className="size-20 shrink-0 border border-(--line)" style={{ background: `var(${token})` }} />
      <div className="min-w-0">
        <p className={name}>{is}</p>
        <p className={`${small} mt-1 font-mono text-[13px]!`}>{token}{value.startsWith('#') ? `  ${value}` : ''}</p>
        <p className={`${body} mt-1`}>{says}</p>
      </div>
    </li>
  );
}

const Mode = ({ mode }: { mode: 'light' | 'dark' }) => (
  <section className="paper-theme border border-(--line) p-10" data-color-mode={mode} style={{ colorScheme: mode }}>
    <h2 className={`${small} mb-6`}>{mode === 'light' ? 'On paper' : 'At night'}</h2>
    <ul className="border-b border-(--line)">{inks.map(i => <Swatch key={i.token} {...i} />)}</ul>
    <div className="mt-8 flex items-center gap-4">
      <span className="flex h-11 items-center bg-foreground px-5 text-[15px] text-background dark:bg-(--stock) dark:text-(--on-stock)" style={mode === 'dark' ? { background: 'var(--stock)', color: 'var(--on-stock)' } : { background: 'var(--foreground)', color: 'var(--background)' }}>Subscribe</span>
      <span className={outlined}>Draw another</span>
      <span className="flex border border-(--line)"><button type="button" aria-pressed className={`${choice} border-r px-4`}>Human</button><button type="button" className={`${choice} px-4`}>Agent</button></span>
    </div>
  </section>
);

export default function Color() {
  return (
    <Sheet title="Two inks on two stocks" says="Words are near-black and drawings are brown. Sand is a second stock of paper: always a surface on paper, never a thin line. At night it does the drawing.">
      <div className="grid grid-cols-2 gap-10"><Mode mode="light" /><Mode mode="dark" /></div>
    </Sheet>
  );
}
