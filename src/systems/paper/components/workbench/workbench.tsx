import type { ReactNode } from 'react';
import { dots } from '../figure';
import figure from '../figure/figure.module.css';
import { sheets, type Sheet } from '../ink';
import { caption } from '../type';
import styles from './workbench.module.css';

// A tool that fills its window: what's being made on a sheet in the middle of the dots, what there is to choose from in a row under it,
// and its settings down the side. On a phone the sheet stays at the top and the rest passes under it.

export function Workbench({ name, shape, stage, says, controls, row, children }: { /** The tool, for someone who can't see it. */ name: string; /** The sheet's width over its height. */ shape: number; /** What's on the sheet. */ stage: ReactNode; /** The line under it. */ says: ReactNode; controls?: ReactNode; /** What there is to choose from. */ row: ReactNode; /** Its settings. */ children: ReactNode }) {
  return (
    <main className="flex flex-col bg-background text-foreground md:h-dvh md:flex-row md:overflow-hidden">
      <h1 className="sr-only">{name}</h1>
      <div className="contents min-w-0 flex-1 flex-col md:flex">
        <div className={`${dots} sticky top-0 z-10 h-[46dvh] shrink-0 border-b border-foreground/20 bg-background p-4 md:static md:h-auto md:min-h-0 md:flex-1 md:shrink md:p-8`}>
          <div className={`${styles.room} grid size-full place-items-center`}>
            <div className={`${styles.sheet} relative overflow-hidden border border-foreground/25 bg-background`} style={{ '--shape': shape } as never}>{stage}</div>
          </div>
        </div>
        <div className="px-5 py-4 md:px-8 md:pb-6">
          <div className="flex min-h-10 items-center justify-between gap-x-8 gap-y-3 text-[14px] max-md:flex-wrap">
            <p className={`${caption} min-w-0`}>{says}</p>
            {controls && <div className="flex shrink-0 items-center gap-2.5">{controls}</div>}
          </div>
          <div className="mt-4">{row}</div>
        </div>
      </div>
      <aside className="shrink-0 border-foreground/20 text-[14px] max-md:border-t md:w-[19rem] md:overflow-y-auto md:border-l">{children}</aside>
    </main>
  );
}

/** One part of the settings, ruled off from the next. */
export function Group({ name, side, children }: { name: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={name} className="border-foreground/20 px-5 py-4 not-last:border-b">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-[1rem]">{name}</h2>
        {side}
      </div>
      {children}
    </section>
  );
}

/** One of a few, in a ruled row. The one it's on is in sand. */
export function Choices<T extends string | number>({ name, value, options, onChange }: { name: string; value: T; options: readonly { value: T; name: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={name} className="flex border border-foreground/25">
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className="min-h-9 flex-1 border-foreground/25 px-2 text-center transition-colors not-last:border-r hover:bg-foreground/5 aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">
          {o.name}
        </button>
      ))}
    </div>
  );
}

/** A matter of degree. Pressed twice, it goes back to where it began. */
export function Slider({ name, value, min, max, step = 0.05, rest, says, onChange }: { name: string; value: number; min: number; max: number; step?: number; /** Where it began. */ rest: number; says?: string; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 py-0.5">
      <span className="w-24 shrink-0 truncate">{name}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} onDoubleClick={() => onChange(rest)} className={`${figure.range} min-w-0 flex-1`} />
      <output className={`w-9 shrink-0 text-right text-[13px] tabular-nums ${Math.abs(value - rest) > 1e-6 ? '' : 'text-muted-foreground'}`}>{says ?? value.toFixed(2)}</output>
    </label>
  );
}

/** What it's drawn on. */
export function Sheets({ value, onChange }: { value: Sheet; onChange: (id: Sheet['id']) => void }) {
  return (
    <div role="group" aria-label="Paper" className="grid grid-cols-4 gap-2">
      {sheets.map(s => (
        <button key={s.id} type="button" aria-label={s.name} title={s.name} aria-pressed={s.id === value.id} onClick={() => onChange(s.id)} className={`${pick} h-9`} style={{ background: s.bg }}>
          <i aria-hidden="true" className="absolute top-1/2 left-1/2 h-px w-4 -translate-1/2" style={{ background: s.line }} />
        </button>
      ))}
    </div>
  );
}

/** A picture there is to choose, in a row of them. */
export const pick = 'relative block w-full cursor-pointer overflow-hidden border border-foreground/20 transition-colors hover:border-(--pen) aria-pressed:border-(--pen) aria-pressed:outline aria-pressed:outline-(--pen)';

/** The sheet's shapes. */
export const shapes = [
  { value: 1200 / 630, name: 'Wide' },
  { value: 1, name: 'Square' },
  { value: 4 / 5, name: 'Tall' },
] as const;
/** The shape to begin with: wide, or square on a phone, where it's the larger. */
export const firstShape = () => shapes[window.innerWidth < 768 ? 1 : 0].value;

/** Hands a finished picture over as a file. */
export function save(canvas: HTMLCanvasElement, name: string) {
  Object.assign(document.createElement('a'), { download: `${name}.png`, href: canvas.toDataURL('image/png') }).click();
}
