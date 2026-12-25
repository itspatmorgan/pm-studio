import { useEffect, useRef, useState } from 'react';
import { choice } from '@/systems/uads/components/button';
import { Press } from '@/systems/uads/components/figure';
import { sheetOf, sheets, type Sheet } from '@/systems/uads/components/ink';
import { DOTS, empties, holds, nameOf, partsOf, PATRICK, PixelLetter, rowsOf, same, STUDIO, withHeld, type Holds, type Mark } from '@/systems/uads/components/pixel-field';
import { useDark, useReduced } from '@/systems/uads/components/theme-hooks';
import { Choices, firstShape, Group, pick, save, shapes, Sheets, Slider, Workbench } from '@/systems/uads/components/workbench';
import { all, began, draw, tiles, ways, type Look, type Moment, type Motion } from './mark';
import { Held, Used } from './picture';
import { InUse } from './in-use';

// A mark on the sheet, to be pulled about: his, Design Studio's, or anyone's letter, since they all come from one rule. Under it is every
// way to draw it, and each goes to all its parts or only to the one that's picked. It can be seen by itself or everywhere it's used.

const motions: { value: Motion; name: string }[] = [
  { value: 'still', name: 'Still' },
  { value: 'wave', name: 'Wave' },
  { value: 'turn', name: 'Turn' },
  { value: 'scatter', name: 'Scatter' },
];
const some = <T,>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)];
const quiet = 'text-[13px] text-muted-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground';
const upper = (text: string) => text[0].toUpperCase() + text.slice(1);

/** What a mark is called, or what it's made of when it's nobody's yet. */
const saysOf = (mark: Mark) => (same(mark, PATRICK) || same(mark, STUDIO) || mark.held === 'nothing' ? nameOf(mark) : `${nameOf(mark)} with a ${mark.held}`);
/** Where one of a mark's parts is, or what it is if it isn't a pixel. */
function partName(mark: Mark, i: number) {
  const part = partsOf(mark)[i];
  if (part.shape) return upper(mark.held);
  return `${part.row < 0 ? 'Top' : part.row > 0 ? 'Bottom' : 'Middle'} ${part.col <= 0 ? 'left' : 'right'}`;
}

export function Bench({ opensOn }: { /** The mark it opens with. */ opensOn: Mark }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [look, setLook] = useState<Look>({ ...began, mark: opensOn });
  const [paper, setPaper] = useState<Sheet['id'] | null>(null);
  const [shape, setShape] = useState<number>(firstShape);
  const [view, setView] = useState<'mark' | 'use'>('mark');
  const [picked, setPicked] = useState<number | null>(null);
  const moment = useRef<Moment>({ clock: 0 });
  const { mark } = look;
  const count = partsOf(mark).length;
  const free = empties(mark.letter);
  const sheet = sheetOf(paper, dark);
  const set = (next: Partial<Look>) => setLook(was => ({ ...was, ...next }));
  const moves = !reduced && look.motion !== 'still';
  const give = (id: string) => set({ ways: picked === null ? all(id) : look.ways.map((w, i) => (picked === i ? id : w)) });
  const used = look.ways.slice(0, count);
  const alike = used.every(w => w === used[0]);
  const wayName = (id: string) => ways.find(w => w.id === id)!.name;

  const take = (next: Mark) => {
    setPicked(null);
    set({ mark: next });
  };
  // A letter keeps what the one before had in its empty place. After his, which has nothing, it's given the cursor.
  const letterOf = (letter: string, from: Mark) => (letter === PATRICK.letter ? PATRICK : withHeld(letter, same(from, PATRICK) ? 'cursor' : from.held, from.at));

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // Escape lets go of a part first, and only then closes whatever this is open in.
      if (e.key === 'Escape' && picked !== null) {
        e.preventDefault();
        setPicked(null);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [picked]);

  const shuffle = () => {
    const mixed = Math.random() < 0.6;
    const one = some(ways).id;
    setPicked(null);
    setLook(was => ({ ...was, ways: was.ways.map(() => (mixed ? some(ways).id : one)), gap: some([0, 1, 2, 2, 3]), across: some([1, 1, 1, 2, 3, 5]), size: some([0.55, 0.62, 0.7]), motion: some(motions).value }));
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
    save(out, `pixel-mark-${nameOf(mark).toLowerCase().replace(' ', '-')}`);
  };

  const drawnAs = alike ? wayName(used[0]).toLowerCase() : used.map(wayName).filter((n, i, list) => list.indexOf(n) === i).map(n => n.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1');
  return (
    <div ref={root}>
      <Workbench
        name="Pixel Mark"
        shape={view === 'use' ? shapes[0].value : shape}
        stage={view === 'use' ? <InUse look={look} sheet={sheet} moves={moves} /> : <Held look={look} label={saysOf(mark)} sheet={sheet} moves={moves} reduced={reduced} picked={picked} onPick={setPicked} moment={moment} />}
        says={view === 'use' ? 'On a page, as an app, in a tab, on a shared link and as an endpaper' : `${saysOf(mark)}, ${drawnAs}`}
        controls={
          <>
            <div className="w-44"><Choices name="Show" value={view} options={[{ value: 'mark', name: 'The mark' }, { value: 'use', name: 'In use' }]} onChange={setView} /></div>
            <button type="button" onClick={shuffle} className="h-10 bg-foreground px-4 text-background transition-opacity hover:opacity-85 dark:bg-(--stock) dark:text-(--on-stock)">Shuffle</button>
          </>
        }
        row={
          <div className="grid grid-cols-6 gap-2 md:gap-2.5">
            {ways.map(way => (
              <button key={way.id} type="button" aria-label={way.name} title={way.name} aria-pressed={picked === null ? alike && used[0] === way.id : look.ways[picked] === way.id} onClick={() => give(way.id)} className={`${pick} aspect-square md:aspect-auto md:h-24`}>
                <Used look={{ ...began, mark, ways: all(way.id), size: 0.66, motion: 'still' }} sheet={sheet} moves={false} className="absolute inset-0 size-full" />
              </button>
            ))}
          </div>
        }
      >
        <Group name="Mark">
          <div role="group" aria-label="Mark" className="grid grid-cols-2 gap-2">
            {[PATRICK, STUDIO].map(m => (
              <button key={m.letter} type="button" aria-pressed={same(m, mark)} onClick={() => take(m)} className={`${pick} grid place-items-center gap-2.5 px-2 pt-4 pb-2.5 aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)`}>
                <PixelLetter mark={m} rows={3} className="h-16" />
                <span className="font-serif text-[1rem] leading-tight">{nameOf(m)}</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Another letter" className="mt-2 grid grid-cols-9 border-t border-l border-(--line)">
            {Object.keys(DOTS).map(l => (
              <button key={l} type="button" aria-label={l.toUpperCase()} aria-pressed={l === mark.letter} onClick={() => take(letterOf(l, mark))} className={`${choice} h-8! cursor-pointer border-r border-b font-serif text-[15px]!`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </Group>
        <Group name="In the empty place">
          <div role="group" aria-label="In the empty place" className="grid grid-cols-3 border-t border-l border-(--line)">
            {holds.map((h: Holds) => <button key={h} type="button" aria-pressed={h === mark.held} onClick={() => take(withHeld(mark.letter, h, mark.at))} className={`${choice} h-9! cursor-pointer border-r border-b`}>{upper(h)}</button>)}
          </div>
        </Group>
        <Group name="Parts" side={<button type="button" aria-pressed={picked === null} onClick={() => setPicked(null)} className={`${quiet} ${picked === null ? 'invisible' : ''}`}>All of them</button>}>
          <div className="flex items-center gap-5">
            <div role="group" aria-label="Parts" className="grid shrink-0 grid-cols-2 gap-1">
              {partsOf(mark).map((p, i) => (
                <button key={i} type="button" aria-label={partName(mark, i)} aria-pressed={picked === null || picked === i} onClick={() => setPicked(picked === i ? null : i)} style={{ gridColumn: p.col <= 0 ? 1 : 2, gridRow: p.row + (rowsOf(mark.letter) + 1) / 2 }} className={`size-7 border border-foreground/30 transition-colors hover:border-foreground aria-pressed:bg-(--stock) ${p.shape ? 'rounded-full' : ''}`} />
              ))}
              {mark.held !== 'nothing' && free.filter(d => d !== mark.at).map(d => (
                <button key={`empty ${d}`} type="button" aria-label={`Put the ${mark.held} here`} title={`Put the ${mark.held} here`} onClick={() => take(withHeld(mark.letter, mark.held, d))} style={{ gridColumn: d > 3 ? 2 : 1, gridRow: ((d - 1) % 3) + 1 }} className="size-7 border border-dashed border-foreground/30 transition-colors hover:border-foreground" />
              ))}
            </div>
            <p className="font-serif text-[1.0625rem] leading-[1.3]">
              {picked === null ? 'All of them' : partName(mark, picked)}
              <span className="block text-[15px] text-muted-foreground italic">{picked === null && !alike ? 'Mixed' : wayName(look.ways[picked ?? 0])}</span>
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
