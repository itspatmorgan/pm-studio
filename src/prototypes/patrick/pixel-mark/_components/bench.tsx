import { useEffect, useRef, useState } from 'react';
import { choice } from '@/systems/uads/components/button';
import { Press } from '@/systems/uads/components/figure';
import { sheetOf, sheets, type Sheet } from '@/systems/uads/components/ink';
import { DOTS, empties, holds, nameOf, partsOf, PATRICK, PixelLetter, rowsOf, same, STUDIO, withHeld, type Holds, type Mark } from '@/systems/uads/components/pixel-field';
import { useDark, useReduced } from '@/systems/uads/components/theme-hooks';
import { Choices, firstShape, Group, pick, save, shapes, Sheets, Slider, Workbench } from '@/systems/uads/components/workbench';
import { all, began, draw, pictures, ways, type Look, type Moment, type Motion } from './mark';
import { Held, Used } from './picture';
import { InUse } from './in-use';

// A mark on the sheet, to be pulled about: his, Design Studio's, or the first letter of any name, since they all come from one rule.
// Under it is everything it can be made of, for all its parts or only the one that's picked. Down the side, what there is to choose is
// drawn, not named: the alphabet is in marks, and what goes in the empty place is shown as it is. It can be seen put to use too.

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

/** One of the shapes there are for an empty place. */
const Shape = ({ held }: { held: Holds }) => {
  const shape = partsOf(withHeld('d', held)).at(-1)!.shape;
  return (
    <svg viewBox="-0.4 -0.4 1.8 1.8" className="size-7" fill="currentColor" aria-hidden="true">
      {shape ? <path d={`M${shape.map(p => p.join(' ')).join('L')}Z`} /> : <rect width="1" height="1" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2.5 2.5" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
};

export function Bench({ opensOn, made }: { /** The mark it opens with. */ opensOn: Mark; /** What that's made of. */ made: string }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [look, setLook] = useState<Look>({ ...began, mark: opensOn, ways: all(made) });
  const [paper, setPaper] = useState<Sheet['id'] | null>(null);
  const [shape, setShape] = useState<number>(firstShape);
  const [view, setView] = useState<'mark' | 'use'>('mark');
  const [picked, setPicked] = useState<number | null>(null);
  /** What's been typed, if it isn't what the mark is called already. */
  const [typed, setTyped] = useState<string | null>(null);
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

  const take = (next: Mark, name: string | null = null) => {
    setPicked(null);
    setTyped(name);
    set({ mark: next });
  };
  // A letter keeps what the one before had in its empty place. After his, which has nothing, it's given the cursor.
  const letterOf = (letter: string, from: Mark) => (letter === PATRICK.letter ? PATRICK : withHeld(letter, same(from, PATRICK) ? 'cursor' : from.held, from.at));

  const name = typed?.trim() || nameOf(mark);
  const call = (text: string) => {
    const letter = [...text.toLowerCase()].find(l => Object.hasOwn(DOTS, l));
    take(letter && letter !== mark.letter ? letterOf(letter, mark) : mark, text);
  };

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
    setLook(was => ({ ...was, ways: was.ways.map(() => (mixed ? some(ways).id : one)), gap: some([0, 1, 2, 2, 3]), across: some([1, 1, 1, 1, 3, 5]) }));
    setPaper(some(sheets.filter(s => s.id !== sheet.id)).id);
  };
  const keep = () => {
    const h = Math.round(1200 / Math.max(1, shape)) * 2;
    const w = Math.round(h * shape);
    const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = out.getContext('2d')!;
    // At the size it's on screen, scaled up, so its lines are as heavy as they look there.
    ctx.scale(2.5, 2.5);
    draw(ctx, reduced ? { ...look, motion: 'still' } : look, sheet, w / 2.5, h / 2.5, moment.current, pictures(() => {}));
    save(out, `pixel-mark-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
  };

  const drawnAs = alike ? wayName(used[0]).toLowerCase() : used.map(wayName).filter((n, i, list) => list.indexOf(n) === i).map(n => n.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1');
  return (
    <div ref={root}>
      <Workbench
        name="Pixel Mark"
        shape={view === 'use' ? shapes[0].value : shape}
        stage={view === 'use' ? <InUse look={look} name={name} sheet={sheet} moves={moves} /> : <Held look={look} label={saysOf(mark)} sheet={sheet} moves={moves} reduced={reduced} picked={picked} onPick={setPicked} moment={moment} />}
        says={view === 'use' ? `${name}, put to use` : `${typed?.trim() || saysOf(mark)}, in ${drawnAs}`}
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
        <Group name="Name">
          <input
            aria-label="Name"
            value={typed ?? nameOf(mark)}
            maxLength={24}
            autoComplete="off"
            spellCheck={false}
            onFocus={e => e.target.select()}
            onChange={e => call(e.target.value)}
            className="w-full border-b border-(--line) bg-transparent pb-1.5 font-serif text-[1.625rem] leading-tight tracking-[-0.015em] outline-none focus:border-foreground"
          />
          <div role="group" aria-label="Letter" className="mt-4 grid grid-cols-7">
            {Object.keys(DOTS).map(l => (
              <button key={l} type="button" aria-label={l.toUpperCase()} aria-pressed={l === mark.letter} onClick={() => take(letterOf(l, mark))} className="grid h-14 cursor-pointer place-items-center content-center gap-1 text-foreground/70 transition-colors hover:text-foreground aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">
                <PixelLetter mark={l === mark.letter ? mark : letterOf(l, mark)} rows={3} className="h-8" />
                <span aria-hidden="true" className="text-[11px] leading-none opacity-70">{l.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </Group>
        <Group name="Empty place" side={picked !== null && <button type="button" onClick={() => setPicked(null)} className={quiet}>All parts</button>}>
          <div className="flex items-center gap-6">
            <div role="group" aria-label="Parts" className="grid shrink-0 grid-cols-2 gap-1">
              {partsOf(mark).map((p, i) => (
                <button key={i} type="button" aria-label={partName(mark, i)} title={partName(mark, i)} aria-pressed={picked === i} onClick={() => setPicked(picked === i ? null : i)} style={{ gridColumn: p.col <= 0 ? 1 : 2, gridRow: p.row + (rowsOf(mark.letter) + 1) / 2 }} className={`grid size-7 cursor-pointer place-items-center transition-colors aria-pressed:text-(--on-stock) ${p.shape ? 'aria-pressed:bg-(--stock)' : 'bg-foreground hover:bg-foreground/80 aria-pressed:bg-(--stock)'}`}>
                  {p.shape && <Shape held={mark.held} />}
                </button>
              ))}
              {free.filter(d => mark.held === 'nothing' || d !== mark.at).map(d => {
                const says = mark.held === 'nothing' ? 'Put the cursor here' : `Put the ${mark.held} here`;
                return <button key={`empty ${d}`} type="button" aria-label={says} title={says} onClick={() => take(withHeld(mark.letter, mark.held === 'nothing' ? 'cursor' : mark.held, d), typed)} style={{ gridColumn: d > 3 ? 2 : 1, gridRow: ((d - 1) % 3) + 1 }} className="size-7 cursor-pointer border border-dashed border-foreground/35 transition-colors hover:border-foreground" />;
              })}
            </div>
            <div role="group" aria-label="In the empty place" className="grid flex-1 grid-cols-3 border-t border-l border-(--line)">
              {holds.map((h: Holds) => <button key={h} type="button" aria-label={upper(h)} title={upper(h)} aria-pressed={h === mark.held} onClick={() => take(withHeld(mark.letter, h, mark.at), typed)} className={`${choice} h-12! cursor-pointer border-r border-b`}><Shape held={h} /></button>)}
            </div>
          </div>
        </Group>
        <Group name="Spacing" side={(look.size !== began.size || look.gap !== began.gap || look.across !== 1) && <button type="button" className={quiet} onClick={() => set({ size: began.size, gap: began.gap, across: 1 })}>Reset</button>}>
          <Slider name="Size" value={look.size} min={0.2} max={1.2} step={0.01} rest={began.size} says={`${Math.round(look.size * 100)}%`} onChange={size => set({ size })} />
          <Slider name="Gap" value={look.gap} min={0} max={5} step={0.1} rest={began.gap} says={look.gap.toFixed(1)} onChange={gap => set({ gap })} />
          <Slider name="Repeat" value={look.across} min={1} max={12} step={1} rest={1} says={String(look.across)} onChange={across => set({ across })} />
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
