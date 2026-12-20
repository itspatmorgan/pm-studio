import { useEffect, useRef, useState } from 'react';
import { everyEssay } from '@/systems/paper/components/essay-timeline';
import { Press } from '@/systems/paper/components/figure';
import { sheetOf } from '@/systems/paper/components/ink';
import { changedSettings, createPatternRenderer, DEFAULT_SETTINGS, patternById, PatternCanvas, resolveSettings, settingsFor, visualYaml, type PatternRenderer, type RenderStats } from '@/systems/paper/components/pattern-engine';
import { useDark, useReduced } from '@/systems/paper/components/theme-hooks';
import { caption, serif } from '@/systems/paper/components/type';
import { Choices, Group, pick, save, shapes, Sheets, Slider, Workbench } from '@/systems/paper/components/workbench';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon } from '@/systems/paper/libraries/icons';
import { cover, ORDER, setTitle, type Drawing } from './drawing';
import { room, useStills } from './stills';

// One drawing on the sheet, live and answering the pointer. All sixteen are under it in the same seed and paper, in a heavier line since
// they're small, so comparing is only looking. Beside it are its settings, which each pattern names for itself, and the essays it has drawn for.

const another = () => 1 + Math.floor(Math.random() * 999);
const quiet = 'text-[13px] text-muted-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground';

export function Bench({ initial }: { initial: Drawing }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const [d, setD] = useState(initial);
  const set = (next: Partial<Drawing>) => setD(was => ({ ...was, ...next }));
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [copied, setCopied] = useState(false);
  const renderer = useRef<PatternRenderer | null>(null);
  const words = useRef<HTMLCanvasElement>(null);

  const sheet = sheetOf(d.sheet, dark);
  const pattern = patternById(d.pattern)!;
  const settings = resolveSettings(d.settings);
  const changed = Object.keys(changedSettings(d.settings)).length > 0;
  const at = everyEssay.findIndex(e => e.pattern === d.pattern && e.seed === d.seed);
  const essay = everyEssay[at];
  const last = useRef(Math.max(0, at));
  if (at >= 0) last.current = at;

  const layout = d.title === null ? null : cover(d.pattern, d.shape);
  const art = layout?.art ?? { x: 0, y: 0, w: 1, h: 1 };
  const wider = room(d.pattern, (d.shape * art.w) / art.h);

  // A new pattern starts at its own scale and detail. The rest carries over.
  const choose = (id: string) => setD(was => (was.pattern === id ? was : { ...was, pattern: id, settings: { ...was.settings, scale: 1, detail: 1 } }));
  const open = (i: number) => {
    const n = (i + everyEssay.length) % everyEssay.length;
    last.current = n;
    const e = everyEssay[n];
    setD(was => ({ ...was, pattern: e.pattern, seed: e.seed, settings: {}, nine: false, title: was.title === null ? null : e.title }));
  };

  const row = useStills(ORDER.map(id => ({ key: id, pattern: id, seed: d.seed })), { sheet, mode: 'standard', settings: { weight: 2.5, ink: 1.5 }, w: 72, h: 72, ratio: 2 });
  const nine = useStills(
    Array.from({ length: 9 }, (_, i) => ({ key: String(i), pattern: d.pattern, seed: ((d.seed + i * 37 - 1) % 999) + 1 })),
    d.nine ? { sheet, mode: d.mode, settings: d.settings, w: Math.round(300 * Math.min(1, d.shape)), h: Math.round(300 * Math.min(1, d.shape) / d.shape), ratio: 2 } : null,
  );

  // The arrows go through the patterns, so two can be compared in place. Space holds it still.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.matches('input'))) return;
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (by) setD(was => ({ ...was, pattern: ORDER[(ORDER.indexOf(was.pattern) + by + ORDER.length) % ORDER.length], settings: { ...was.settings, scale: 1, detail: 1 } }));
      else if (e.key === ' ' && !(e.target instanceof Element && e.target.matches('button'))) setD(was => ({ ...was, plays: !was.plays }));
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const title = d.title;
  useEffect(() => {
    const el = words.current;
    if (!el || title === null) return;
    let live = true;
    const draw = () => {
      if (!live || !el.offsetWidth) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = el.offsetWidth * dpr;
      el.height = el.offsetHeight * dpr;
      setTitle(el.getContext('2d')!, title, cover(d.pattern, d.shape), sheet, el.width, el.height);
    };
    const size = new ResizeObserver(draw);
    size.observe(el);
    void document.fonts.load("40px 'Newsreader'").then(draw);
    return () => {
      live = false;
      size.disconnect();
    };
  }, [title, d.pattern, d.shape, sheet]);

  /** The sheet as it is this moment, drawn again at twice the size. */
  const keep = () => {
    const h = Math.round(1200 / Math.max(1, d.shape)) * 2;
    const w = Math.round(h * d.shape);
    const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = out.getContext('2d')!;
    ctx.fillStyle = sheet.bg;
    ctx.fillRect(0, 0, w, h);
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * art.w * wider.by), height: Math.round(h * art.h) });
    const r = createPatternRenderer(canvas, { pattern, seed: d.seed, theme: sheet.dark ? 'dark' : 'light', mode: d.mode, settings: d.settings, colors: { bg: sheet.bg, ink: sheet.line }, motion: false, pointer: false, maxPixelRatio: 1 });
    if (d.plays && !reduced && renderer.current) r.renderAt(renderer.current.time);
    else r.renderAt();
    ctx.save();
    ctx.beginPath();
    ctx.rect(art.x * w, art.y * h, art.w * w, art.h * h);
    ctx.clip();
    ctx.drawImage(canvas, (art.x - wider.left * art.w) * w, art.y * h);
    ctx.restore();
    r.dispose();
    if (title !== null && layout) setTitle(ctx, title, layout, sheet, w, h);
    save(out, `${essay && title !== null ? essay.slug : `${d.pattern}-${d.seed}`}`);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(visualYaml({ version: 2, pattern: d.pattern, seed: d.seed, settings: changedSettings(d.settings) }));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const pc = (n: number) => `${n * 100}%`;
  return (
    <div ref={root}>
      <Workbench
        name="Pattern Engine"
        shape={d.shape}
        stage={
          d.nine ? (
            <div className="grid size-full grid-cols-3 grid-rows-3" style={{ background: sheet.bg }}>
              {Array.from({ length: 9 }, (_, i) => {
                const seed = ((d.seed + i * 37 - 1) % 999) + 1;
                return (
                  <button key={i} type="button" aria-label={`${pattern.label}, no. ${seed}`} onClick={() => set({ seed, nine: false })} className="relative overflow-hidden border-foreground/20 outline-(--pen) not-nth-[3n]:border-r nth-[-n+6]:border-b hover:outline-2 hover:-outline-offset-2 focus-visible:outline-2 focus-visible:-outline-offset-2">
                    {nine[i] && <img src={nine[i]} alt="" className="absolute inset-0 size-full object-cover" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <div className="absolute overflow-hidden" style={{ left: pc(art.x), top: pc(art.y), width: pc(art.w), height: pc(art.h), background: sheet.bg }}>
                <div className="absolute inset-y-0" style={{ width: pc(wider.by), left: pc(-wider.left) }}>
                  <PatternCanvas pattern={d.pattern} seed={d.seed} theme={sheet.dark ? 'dark' : 'light'} mode={d.mode} colors={{ bg: sheet.bg, ink: sheet.line }} settings={d.settings} motion={d.plays && !reduced} renderer={renderer} onStats={setStats} label={`${pattern.label}, being drawn`} />
                </div>
              </div>
              {title !== null && <canvas ref={words} role="img" aria-label={title} className="pointer-events-none absolute inset-0 size-full" />}
            </>
          )
        }
        says={d.nine ? `Nine of ${pattern.label.toLowerCase()}` : <>{pattern.label}, no. {d.seed}. <span className="max-lg:hidden">{pattern.motion}</span></>}
        controls={
          <>
            {!reduced && !d.nine && <Press onClick={() => set({ plays: !d.plays })} className="w-20 px-0">{d.plays ? 'Pause' : 'Play'}</Press>}
            <Press onClick={() => set({ nine: !d.nine })} className="w-24 px-0">{d.nine ? 'See one' : 'See nine'}</Press>
            <button type="button" onClick={() => set({ seed: another() })} className="border border-transparent bg-foreground px-3.5 py-2 text-background transition-opacity hover:opacity-85 dark:bg-(--stock) dark:text-(--on-stock)">Draw another</button>
          </>
        }
        row={
          <div className="grid grid-cols-8 gap-1.5 lg:grid-cols-16">
            {ORDER.map(id => (
              <button key={id} type="button" aria-label={patternById(id)!.label} title={patternById(id)!.label} aria-pressed={id === d.pattern} onClick={() => choose(id)} className={`${pick} aspect-square`} style={{ background: sheet.bg }}>
                {row[id] && <img src={row[id]} alt="" className="absolute inset-0 size-full object-cover" />}
              </button>
            ))}
          </div>
        }
      >
        <Group name="Drawing" side={changed && <button type="button" className={quiet} onClick={() => set({ settings: {} })}>Reset</button>}>
          {settingsFor(pattern).map(([key, s]) => (
            <Slider key={key} name={s.label} value={settings[key]} min={s.min} max={s.max} step={s.step} rest={DEFAULT_SETTINGS[key]} onChange={v => setD(was => ({ ...was, settings: { ...was.settings, [key]: v } }))} />
          ))}
        </Group>
        <Group name="Drawn in"><Choices name="Drawn in" value={d.mode} options={[{ value: 'standard', name: 'Line' }, { value: 'ascii', name: 'Type' }]} onChange={mode => set({ mode })} /></Group>
        <Group name="Paper">
          <Sheets value={sheet} onChange={id => set({ sheet: id })} />
          <div className="mt-2.5"><Choices name="Shape" value={d.shape} options={shapes} onChange={shape => set({ shape })} /></div>
        </Group>
        <Group
          name="For an essay"
          side={
            <span className="-my-1 flex items-center">
              <button type="button" aria-label="Newer essay" onClick={() => open(at >= 0 ? at - 1 : last.current)} className="grid size-8 place-items-center text-muted-foreground transition-colors hover:text-foreground"><HugeiconsIcon icon={ArrowLeft01Icon} size={16} /></button>
              <button type="button" aria-label="Older essay" onClick={() => open(at >= 0 ? at + 1 : last.current)} className="grid size-8 place-items-center text-muted-foreground transition-colors hover:text-foreground"><HugeiconsIcon icon={ArrowRight01Icon} size={16} /></button>
            </span>
          }
        >
          <p className={`${serif} line-clamp-2 min-h-[2.6em] text-[1.0625rem] leading-[1.3]`}>
            {essay ? <a href={`https://itspatmorgan.com/writing/${essay.slug}`} target="_blank" rel="noopener noreferrer" className="hover:underline hover:decoration-1 hover:underline-offset-4">{essay.title}</a> : <span className="text-muted-foreground">{everyEssay.length} essays, each with its own drawing</span>}
          </p>
          <label className="mt-3 flex items-center gap-2.5">
            <input type="checkbox" checked={title !== null} onChange={e => set({ title: e.target.checked ? (essay?.title ?? pattern.label) : null, nine: false })} className="size-4 appearance-none border border-foreground/40 checked:bg-(--stock) checked:shadow-[inset_0_0_0_3px_var(--background)]" />
            With a title
          </label>
          {title !== null && <input aria-label="Title" value={title} onChange={e => set({ title: e.target.value })} className="mt-3 h-9 w-full border border-foreground/25 bg-background px-2.5 outline-none focus:border-foreground" />}
        </Group>
        <div className="px-5 py-4">
          <div className="grid grid-cols-2 gap-2.5">
            <Press onClick={keep}>Save picture</Press>
            <Press onClick={copy}>{copied ? 'Copied' : 'Copy settings'}</Press>
          </div>
          <p className={`${caption} mt-3 text-[13px]!`}>{stats?.playing && !d.nine ? `${Math.round(stats.fps)} frames a second` : 'Holding still'}</p>
        </div>
      </Workbench>
    </div>
  );
}
