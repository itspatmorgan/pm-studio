import { useEffect, useRef, useState } from 'react';
import { Press } from '@/systems/paper/components/figure';
import { sheetOf, sheets, type Sheet } from '@/systems/paper/components/ink';
import { useDark, useReduced } from '@/systems/paper/components/theme-hooks';
import { Choices, firstShape, Group, pick, save, shapes, Sheets, Slider, Workbench } from '@/systems/paper/components/workbench';
import { began, draw, tiles, ways, type Look, type Moment, type Motion } from './mark';
import { Held, Used } from './picture';
import { InUse } from './in-use';

// The mark on the sheet, to be pulled about. Under it is every way to draw it, and each goes to all four pixels or only to the one that's
// picked. It can be seen by itself or everywhere it's used.

const motions: { value: Motion; name: string }[] = [
  { value: 'still', name: 'Still' },
  { value: 'wave', name: 'Wave' },
  { value: 'turn', name: 'Turn' },
  { value: 'scatter', name: 'Scatter' },
];
const places = ['Top left', 'Top right', 'Middle', 'Bottom'];
const some = <T,>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)];
const quiet = 'text-[13px] text-muted-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground';

export function Bench() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [look, setLook] = useState<Look>(began);
  const [paper, setPaper] = useState<Sheet['id'] | null>(null);
  const [shape, setShape] = useState<number>(firstShape);
  const [view, setView] = useState<'mark' | 'use'>('mark');
  const [picked, setPicked] = useState<number | null>(null);
  const moment = useRef<Moment>({ clock: 0 });
  const sheet = sheetOf(paper, dark);
  const set = (next: Partial<Look>) => setLook(was => ({ ...was, ...next }));
  const moves = !reduced && look.motion !== 'still';
  const give = (id: string) => set({ ways: look.ways.map((w, i) => (picked === null || picked === i ? id : w)) as Look['ways'] });
  const same = look.ways.every(w => w === look.ways[0]);
  const nameOf = (id: string) => ways.find(w => w.id === id)!.name;

  useEffect(() => {
    // Escape lets go of a pixel first, and only then closes whatever this is open in.
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || picked === null) return;
      e.preventDefault();
      setPicked(null);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [picked]);

  const shuffle = () => {
    const mixed = Math.random() < 0.6;
    const one = some(ways).id;
    setPicked(null);
    setLook(was => ({ ...was, ways: was.ways.map(() => (mixed ? some(ways).id : one)) as Look['ways'], gap: some([0, 1, 2, 2, 3]), across: some([1, 1, 1, 2, 3, 5]), size: some([0.55, 0.62, 0.7]), motion: some(motions).value }));
    setPaper(some(sheets.filter(s => s.id !== sheet.id)).id);
  };
  const keep = () => {
    const h = Math.round(1200 / Math.max(1, shape)) * 2;
    const w = Math.round(h * shape);
    const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = out.getContext('2d')!;
    // At the size it's on screen, scaled up, so its lines are as heavy as they look there.
    ctx.scale(2.5, 2.5);
    draw(ctx, reduced ? { ...look, motion: 'still' } : look, sheet, w / 2.5, h / 2.5, moment.current, tiles(() => {}));
    save(out, 'pixel-mark');
  };

  return (
    <div ref={root}>
      <Workbench
        name="Pixel Mark"
        shape={view === 'use' ? shapes[0].value : shape}
        stage={view === 'use' ? <InUse look={look} sheet={sheet} moves={moves} /> : <Held look={look} sheet={sheet} moves={moves} reduced={reduced} picked={picked} onPick={setPicked} moment={moment} />}
        says={view === 'use' ? 'On a page, as an app, in a tab, on a shared link and as an endpaper' : same ? nameOf(look.ways[0]) : look.ways.map(nameOf).filter((n, i, all) => all.indexOf(n) === i).map((n, i) => (i ? n.toLowerCase() : n)).join(', ').replace(/, ([^,]*)$/, ' and $1')}
        controls={
          <>
            <div className="w-44"><Choices name="Show" value={view} options={[{ value: 'mark', name: 'The mark' }, { value: 'use', name: 'In use' }]} onChange={setView} /></div>
            <button type="button" onClick={shuffle} className="border border-transparent bg-foreground px-3.5 py-2 text-background transition-opacity hover:opacity-85 dark:bg-(--stock) dark:text-(--on-stock)">Shuffle</button>
          </>
        }
        row={
          <div className={`grid grid-cols-6 gap-2 md:gap-2.5`}>
            {ways.map(way => (
              <button key={way.id} type="button" aria-label={way.name} title={way.name} aria-pressed={picked === null ? same && look.ways[0] === way.id : look.ways[picked] === way.id} onClick={() => give(way.id)} className={`${pick} aspect-square md:aspect-auto md:h-24`}>
                <Used look={{ ...began, ways: [way.id, way.id, way.id, way.id], size: 0.66, motion: 'still' }} sheet={sheet} moves={false} className="absolute inset-0 size-full" />
              </button>
            ))}
          </div>
        }
      >
        <Group name="Pixels" side={<button type="button" aria-pressed={picked === null} onClick={() => setPicked(null)} className={`${quiet} ${picked === null ? 'invisible' : ''}`}>All four</button>}>
          <div className="flex items-center gap-5">
            <div role="group" aria-label="Pixels" className="grid shrink-0 grid-cols-2 gap-1">
              {places.map((name, i) => (
                <button key={name} type="button" aria-label={name} aria-pressed={picked === null || picked === i} onClick={() => setPicked(picked === i ? null : i)} className={`${i > 1 ? 'col-start-1' : ''} size-7 border border-foreground/30 transition-colors hover:border-foreground aria-pressed:bg-(--stock)`} />
              ))}
            </div>
            <p className="font-serif text-[1.0625rem] leading-[1.3]">
              {picked === null ? 'All four' : places[picked]}
              <span className="block text-[15px] text-muted-foreground italic">{picked === null && !same ? 'Mixed' : nameOf(look.ways[picked ?? 0])}</span>
            </p>
          </div>
        </Group>
        <Group name="Proportion" side={(look.size !== began.size || look.gap !== began.gap || look.across !== 1) && <button type="button" className={quiet} onClick={() => set({ size: began.size, gap: began.gap, across: 1 })}>Reset</button>}>
          <Slider name="Size" value={look.size} min={0.2} max={1.4} step={0.01} rest={began.size} says={`${Math.round(look.size * 100)}%`} onChange={size => set({ size })} />
          <Slider name="Gap" value={look.gap} min={0} max={5} step={0.1} rest={began.gap} says={look.gap.toFixed(1)} onChange={gap => set({ gap })} />
          <Slider name="Across" value={look.across} min={1} max={12} step={1} rest={1} says={String(look.across)} onChange={across => set({ across })} />
        </Group>
        {!reduced && <Group name="Motion"><Choices name="Motion" value={look.motion} options={motions} onChange={motion => set({ motion })} /></Group>}
        <Group name="Paper">
          <Sheets value={sheet} onChange={setPaper} />
          {view === 'mark' && <div className="mt-2.5"><Choices name="Shape" value={shape} options={shapes} onChange={setShape} /></div>}
        </Group>
        <div className="px-5 py-4"><Press onClick={keep} className="w-full">Save picture</Press></div>
      </Workbench>
    </div>
  );
}
