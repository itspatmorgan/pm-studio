import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from '@/systems/website/components/button';
import { Tabs, TabsList, TabsTrigger } from '@/systems/website/components/tabs';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Copy01Icon, Download04Icon, HugeiconsIcon, RefreshIcon, ShuffleIcon, Tick02Icon } from '@/systems/website/libraries/icons';
import {
  DEFAULT_SETTINGS,
  PatternCanvas,
  changedSettings,
  createPatternRenderer,
  patternById,
  resolveSettings,
  settingsFor,
  visualCaption,
  visualYaml,
  type Pattern,
  type PatternRenderer,
  type RenderMode,
  type RenderStats,
  type SettingKey,
  type Settings,
  type Theme,
} from '@/systems/website/components/pattern-engine';

// Pattern Engine: the editor for the WebGL pattern engine in @itspatmorgan/kit, which draws every article's art.
// The library on the left shows every pattern as it looks in the current seed, theme and rendering, so comparing is just
// looking. The stage shows the chosen one live, to watch and touch, with a title laid over it when wanted. Under it sit
// the controls for that picture: how it plays, its settings (each pattern names its own scale and detail), the title,
// and the article frontmatter that puts it on the site. A status line reads what it costs on this device.

const GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Fields', ids: ['contours', 'ripples', 'field', 'planet'] },
  { label: 'Growth', ids: ['reaction-diffusion', 'cells', 'cracks', 'subdivision'] },
  { label: 'Long exposure', ids: ['attractor', 'attractor-3d', 'harmonograph', 'sphere'] },
  { label: 'Lines and tiles', ids: ['streamlines', 'ridgelines', 'truchet', 'iso-cells'] },
];
const ORDER = GROUPS.flatMap((g) => g.ids);
const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingKey[];
const W = 1200;
const H = 630;

type Font = 'sans' | 'mono' | 'pixel';
type Placement = 'left' | 'centered' | 'offset';

export interface TitleSettings {
  show: boolean;
  text: string;
  font: Font;
  placement: Placement;
  /** The pattern's name and seed in the corner, as article art captions it. */
  caption: boolean;
}

export interface PatternSettings {
  pattern: string;
  seed: number;
  /** Null follows Studio's own light or dark mode until a theme is picked. */
  theme: Theme | null;
  mode: RenderMode;
  motion: boolean;
  settings: Partial<Settings>;
  title: TitleSettings;
  /** The article whose art this is, when opened from an article. */
  article: string | null;
}

/** An article's art link carries its pattern, seed and changed settings; anything left out takes its default. */
export function settingsFromSearch(search: URLSearchParams): PatternSettings {
  const seed = Number(search.get('seed'));
  const settings: Partial<Settings> = {};
  for (const key of SETTING_KEYS) {
    const value = Number(search.get(key));
    if (search.has(key) && Number.isFinite(value)) settings[key] = value;
  }
  return {
    pattern: patternById(search.get('pattern') ?? '') ? search.get('pattern')! : 'contours',
    seed: Number.isInteger(seed) && seed > 0 ? seed : 207,
    theme: search.get('theme') === 'light' || search.get('theme') === 'dark' ? (search.get('theme') as Theme) : null,
    mode: search.get('render') === 'ascii' ? 'ascii' : 'standard',
    motion: search.get('motion') !== '0',
    settings,
    title: { show: false, text: '', font: 'sans', placement: 'left', caption: false },
    article: search.get('article'),
  };
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)} aria-label={label}>
      <TabsList>
        {options.map((o) => (
          <TabsTrigger key={o.value} value={o.value} className="px-2.5">
            {o.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A setting's slider: its value reads as a multiple of the designed one, and a double click puts it back. */
function Slider({ id, label, value, min, max, step, designed, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; designed: number; onChange: (v: number) => void }) {
  const changed = Math.abs(value - designed) > 1e-6;
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className={['w-28 shrink-0 truncate text-sm', changed ? 'text-foreground' : 'text-muted-foreground'].join(' ')}>
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(designed)}
        title="Double click to reset"
        className="h-1 min-w-0 flex-1 cursor-ew-resize appearance-none rounded-full bg-border accent-foreground [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
      />
      <output htmlFor={id} className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">
        {value.toFixed(2)}
      </output>
    </div>
  );
}

/** Stills of every pattern in the current seed, theme and rendering, drawn one per frame on one offscreen canvas. */
function useThumbnails(seed: number, theme: Theme, mode: RenderMode) {
  const [images, setImages] = useState<Record<string, string>>({});
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;left:-10000px;top:0;width:320px;height:168px';
    document.body.appendChild(canvas);
    let cancelled = false;
    let frame = 0;
    let renderer: PatternRenderer | null = null;
    const queue: Pattern[] = ORDER.map((id) => patternById(id)!);
    const next = () => {
      const pattern = queue.shift();
      if (cancelled || !pattern) return;
      try {
        if (!renderer) renderer = createPatternRenderer(canvas, { pattern, seed, theme, mode, motion: false, pointer: false });
        else renderer.set({ pattern });
      } catch {
        return;
      }
      renderer.renderAt();
      const url = canvas.toDataURL('image/jpeg', 0.88);
      setImages((prev) => ({ ...prev, [pattern.id]: url }));
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      renderer?.dispose();
      canvas.remove();
    };
  }, [seed, theme, mode]);
  return images;
}

function Library({ pattern, seed, theme, mode, onPick }: { pattern: string; seed: number; theme: Theme; mode: RenderMode; onPick: (id: string) => void }) {
  const images = useThumbnails(seed, theme, mode);
  return (
    <nav aria-label="Patterns" className="space-y-5 p-4">
      {GROUPS.map((g) => (
        <div key={g.label}>
          <h2 className="mb-2 px-1 text-xs text-muted-foreground">{g.label}</h2>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
            {g.ids.map((id) => {
              const active = id === pattern;
              return (
                <button key={id} type="button" onClick={() => onPick(id)} aria-current={active ? 'true' : undefined} className="group text-left">
                  <div
                    className={[
                      'aspect-[1200/630] overflow-hidden rounded-md bg-muted ring-offset-2 ring-offset-background transition-shadow',
                      active ? 'ring-2 ring-foreground' : 'ring-1 ring-border group-hover:ring-muted-foreground',
                    ].join(' ')}
                  >
                    {images[id] && <img src={images[id]} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className={['mt-1.5 truncate px-0.5 text-[13px]', active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'].join(' ')}>
                    {patternById(id)!.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Status({ stats, motion }: { stats: RenderStats | null; motion: boolean }) {
  const items: { value: string; unit: string; hint?: string }[] = [
    { value: stats?.playing ? String(Math.round(stats.fps)) : '–', unit: 'fps', hint: motion ? undefined : 'Still: no frames are being drawn' },
    { value: stats?.js ? stats.js.toFixed(2) : '–', unit: 'ms JS' },
    { value: stats?.gpu == null ? 'n/a' : stats.gpu.toFixed(2), unit: 'ms GPU', hint: stats?.gpu == null ? 'This browser does not report GPU time (Chrome on most desktops does)' : undefined },
    { value: stats ? `${stats.width}×${stats.height}` : '–', unit: 'px' },
    { value: stats?.engine ?? '–', unit: '' },
  ];
  return (
    <dl aria-label="Performance on this device" className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
      {items.map(({ value, unit, hint }) => (
        <div key={unit || 'engine'} title={hint} className="flex items-baseline gap-1">
          <dd className="tabular-nums text-foreground">{value}</dd>
          {unit && <dt>{unit}</dt>}
        </div>
      ))}
    </dl>
  );
}

// ── The title over the art ────────────────────────────────────────────────────
// Laid out in the 1200×630 picture's own units, so the stage and the exported PNG match.

const FONTS: Record<Font, { css: string; weight: number; tracking: number }> = {
  sans: { css: "'Geist Variable', 'Geist', ui-sans-serif, system-ui, sans-serif", weight: 500, tracking: -0.02 },
  mono: { css: "'Geist Mono Variable', 'Geist Mono', ui-monospace, monospace", weight: 500, tracking: 0 },
  pixel: { css: "'Geist Pixel Square', ui-monospace, monospace", weight: 400, tracking: 0 },
};

const titleSize = (text: string) => (text.length <= 20 ? 80 : text.length <= 35 ? 68 : text.length <= 50 ? 56 : 46);

/** Where the title's box sits, in picture units: left, top, width, height and how its lines align. */
function titleBox(placement: Placement) {
  if (placement === 'centered') return { x: 80, y: 60, w: W - 160, h: H - 120, align: 'center' as const, valign: 'middle' as const };
  if (placement === 'offset') return { x: 60, y: 80, w: W * 0.55 - 60, h: H - 140, align: 'left' as const, valign: 'top' as const };
  return { x: 60, y: 60, w: W * 0.62 - 60, h: H - 120, align: 'left' as const, valign: 'bottom' as const };
}

function TitleOverlay({ title, caption, theme }: { title: TitleSettings; caption: string; theme: Theme }) {
  const box = titleBox(title.placement);
  const font = FONTS[title.font];
  const color = theme === 'dark' ? '#ede9e3' : '#171716';
  const u = (n: number) => `calc(${n} * 100cqw / ${W})`;
  const style: CSSProperties = {
    position: 'absolute',
    left: u(box.x),
    top: u(box.y),
    width: u(box.w),
    height: u(box.h),
    display: 'flex',
    flexDirection: 'column',
    justifyContent: box.valign === 'top' ? 'flex-start' : box.valign === 'middle' ? 'center' : 'flex-end',
    textAlign: box.align,
    color,
    fontFamily: font.css,
    fontWeight: font.weight,
    letterSpacing: `${font.tracking}em`,
    fontSize: u(titleSize(title.text)),
    lineHeight: 1.05,
    textWrap: 'balance',
  };
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {title.show && title.text && <div style={style}>{title.text}</div>}
      {title.caption && (
        <div style={{ position: 'absolute', right: u(40), bottom: u(32), color, opacity: 0.6, fontFamily: FONTS.mono.css, fontSize: u(15) }}>{caption}</div>
      )}
    </div>
  );
}

/** Breaks text into lines that fit a width, for drawing the title on the exported PNG. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Wraps as the stage's balanced text does: the narrowest width that keeps the same number of lines. */
function balance(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const count = wrap(ctx, text, width).length;
  let lo = width / 2, hi = width;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (wrap(ctx, text, mid).length > count) lo = mid;
    else hi = mid;
  }
  return wrap(ctx, text, hi);
}

export default function PatternsTool({ initial }: { initial: PatternSettings }) {
  const [chosen, setChosen] = useState(initial);
  const root = useRef<HTMLDivElement>(null);
  const studioDark = useDark(root);
  const theme: Theme = chosen.theme ?? (studioDark ? 'dark' : 'light');
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [replay, setReplay] = useState(0);
  const [seedText, setSeedText] = useState(String(initial.seed));
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const renderer = useRef<PatternRenderer | null>(null);
  const pattern = patternById(chosen.pattern)!;
  const settings = resolveSettings(chosen.settings);
  const visual = { version: 2 as const, pattern: chosen.pattern, seed: chosen.seed, settings: changedSettings(chosen.settings) };
  const caption = visualCaption(visual);
  const set = useCallback((patch: Partial<PatternSettings>) => setChosen((s) => ({ ...s, ...patch })), []);
  const setTitle = (patch: Partial<TitleSettings>) => setChosen((s) => ({ ...s, title: { ...s.title, ...patch } }));
  const setSetting = (key: SettingKey, value: number) => setChosen((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
  // A new pattern starts at its own designed scale and detail; weight, ink, speed and grain carry over.
  const pick = useCallback((id: string) => setChosen((s) => (s.pattern === id ? s : { ...s, pattern: id, settings: { ...s.settings, scale: 1, detail: 1 } })), []);

  // ← and → step through the library, so patterns can be compared in place.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setChosen((s) => {
        const i = ORDER.indexOf(s.pattern) + (e.key === 'ArrowRight' ? 1 : -1);
        return { ...s, pattern: ORDER[(i + ORDER.length) % ORDER.length], settings: { ...s.settings, scale: 1, detail: 1 } };
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The PNG is the picture at 1200×630, drawn fresh at the moment on stage, with the title set on it as the stage shows it.
  const download = async () => {
    setExporting(true);
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `position:fixed;left:-10000px;top:0;width:${W}px;height:${H}px`;
    document.body.appendChild(canvas);
    try {
      await document.fonts.ready;
      const r = createPatternRenderer(canvas, { pattern, seed: chosen.seed, theme, mode: chosen.mode, settings: chosen.settings, motion: false, pointer: false, maxPixelRatio: 1 });
      const out = document.createElement('canvas');
      out.width = W;
      out.height = H;
      const ctx = out.getContext('2d')!;
      // The canvas keeps no frame between draws, so draw one and copy it in the same moment.
      if (chosen.motion && renderer.current) r.renderAt(renderer.current.time);
      else r.renderAt();
      ctx.drawImage(canvas, 0, 0);
      r.dispose();
      const color = theme === 'dark' ? '#ede9e3' : '#171716';
      if (chosen.title.show && chosen.title.text) {
        const box = titleBox(chosen.title.placement);
        const font = FONTS[chosen.title.font];
        const size = titleSize(chosen.title.text);
        ctx.font = `${font.weight} ${size}px ${font.css}`;
        ctx.letterSpacing = `${font.tracking * size}px`;
        ctx.fillStyle = color;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = box.align;
        const lines = balance(ctx, chosen.title.text, box.w);
        const lead = size * 1.05;
        const block = lines.length * lead;
        const top = box.valign === 'top' ? box.y : box.valign === 'middle' ? box.y + (box.h - block) / 2 : box.y + box.h - block;
        const x = box.align === 'center' ? box.x + box.w / 2 : box.x;
        lines.forEach((line, i) => ctx.fillText(line, x, top + i * lead + size * 0.82));
      }
      if (chosen.title.caption) {
        ctx.font = `15px ${FONTS.mono.css}`;
        ctx.letterSpacing = '0px';
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.textAlign = 'right';
        ctx.fillText(caption, W - 40, H - 32 - 3);
        ctx.globalAlpha = 1;
      }
      const a = document.createElement('a');
      a.download = `${chosen.article ?? `${chosen.pattern}-${chosen.seed}`}-${theme}${chosen.mode === 'ascii' ? '-ascii' : ''}.png`;
      a.href = out.toDataURL('image/png');
      a.click();
    } finally {
      canvas.remove();
      setExporting(false);
    }
  };

  const yaml = visualYaml(visual);
  const copy = async () => {
    await navigator.clipboard.writeText(yaml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const anyChanged = Object.keys(changedSettings(chosen.settings)).length > 0;

  return (
    <div ref={root} className="flex h-full min-h-0 flex-col-reverse md:flex-row">
      <aside className="max-h-[45dvh] min-h-0 shrink-0 overflow-y-auto border-t border-border md:max-h-none md:w-[300px] md:border-t-0 md:border-r">
        <Library pattern={chosen.pattern} seed={chosen.seed} theme={theme} mode={chosen.mode} onPick={pick} />
      </aside>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-6 py-6">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-medium text-foreground">{pattern.label}</h2>
              <p className="text-sm text-muted-foreground">{pattern.motion}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="icon" variant="ghost" aria-label="Replay from the start" title="Replay from the start" onClick={() => setReplay((n) => n + 1)}>
                <HugeiconsIcon icon={RefreshIcon} />
              </Button>
              <Button size="icon" variant="ghost" aria-label="Download PNG" title="Download this frame as a 1200×630 PNG" disabled={exporting} onClick={download}>
                <HugeiconsIcon icon={Download04Icon} />
              </Button>
            </div>
          </div>

          <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border [container-type:inline-size]">
            <PatternCanvas key={replay} pattern={chosen.pattern} seed={chosen.seed} theme={theme} mode={chosen.mode} motion={chosen.motion} settings={chosen.settings} renderer={renderer} onStats={setStats} label={`${pattern.label}: ${pattern.motion}`} />
            <TitleOverlay title={chosen.title} caption={caption} theme={theme} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Segmented label="Motion" value={chosen.motion ? 'on' : 'off'} options={[{ value: 'on', label: 'Moving' }, { value: 'off', label: 'Still' }]} onChange={(v) => set({ motion: v === 'on' })} />
            <Segmented label="Theme" value={theme} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} onChange={(t) => set({ theme: t })} />
            <Segmented label="Rendering" value={chosen.mode} options={[{ value: 'standard', label: 'Standard' }, { value: 'ascii', label: 'ASCII' }]} onChange={(mode) => set({ mode })} />
            <div className="flex items-center gap-1.5">
              <label htmlFor="pattern-seed" className="text-sm text-muted-foreground">
                Seed
              </label>
              <input
                id="pattern-seed"
                inputMode="numeric"
                value={seedText}
                onChange={(e) => {
                  setSeedText(e.target.value);
                  const v = Math.round(Number(e.target.value));
                  if (v > 0) set({ seed: v });
                }}
                className="h-8 w-16 rounded-lg border border-border bg-background px-2 font-mono text-sm text-foreground"
              />
              <Button
                size="icon"
                variant="outline"
                aria-label="New seed"
                title="New seed"
                onClick={() => {
                  const seed = 1 + Math.floor(Math.random() * 999);
                  set({ seed });
                  setSeedText(String(seed));
                }}
              >
                <HugeiconsIcon icon={ShuffleIcon} />
              </Button>
            </div>
          </div>

          <Section
            title="Settings"
            action={
              <Button size="sm" variant="ghost" disabled={!anyChanged} onClick={() => set({ settings: {} })}>
                Reset all
              </Button>
            }
          >
            <div className="grid gap-x-8 gap-y-3 md:grid-cols-2">
              {settingsFor(pattern).map(([key, spec]) => (
                <Slider key={key} id={`setting-${key}`} label={spec.label} value={settings[key]} min={spec.min} max={spec.max} step={spec.step} designed={DEFAULT_SETTINGS[key]} onChange={(v) => setSetting(key, v)} />
              ))}
            </div>
          </Section>

          <div className="grid gap-x-8 md:grid-cols-2">
            <Section
              title="Title"
              action={<Segmented label="Title" value={chosen.title.show ? 'on' : 'off'} options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} onChange={(v) => setTitle({ show: v === 'on' })} />}
            >
              <input
                aria-label="Title text"
                value={chosen.title.text}
                onChange={(e) => setTitle({ text: e.target.value, show: true })}
                placeholder="Article title"
                className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground"
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Segmented label="Font" value={chosen.title.font} options={[{ value: 'sans', label: 'Sans' }, { value: 'mono', label: 'Mono' }, { value: 'pixel', label: 'Pixel' }]} onChange={(font) => setTitle({ font })} />
                <Segmented label="Placement" value={chosen.title.placement} options={[{ value: 'left', label: 'Bottom left' }, { value: 'offset', label: 'Top left' }, { value: 'centered', label: 'Centered' }]} onChange={(placement) => setTitle({ placement })} />
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input type="checkbox" checked={chosen.title.caption} onChange={(e) => setTitle({ caption: e.target.checked })} className="size-4 accent-foreground" />
                Caption with the pattern and seed
              </label>
            </Section>

            <Section
              title={chosen.article ? 'Article art' : 'Use as article art'}
              action={
                <Button size="sm" variant="outline" onClick={copy}>
                  <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} />
                  {copied ? 'Copied' : 'Copy frontmatter'}
                </Button>
              }
            >
              <pre className="overflow-x-auto rounded-lg bg-muted px-3 py-2.5 font-mono text-xs leading-relaxed text-foreground">{yaml}</pre>
              <p className="text-sm text-muted-foreground">
                {chosen.article ? (
                  <>
                    Replace <code className="font-mono text-xs">visual</code> in <code className="font-mono text-xs">src/content/writing/{chosen.article}.md</code>, then redraw its share image with{' '}
                    <code className="font-mono text-xs">node scripts/generate-writing-art.mjs --slug {chosen.article}</code>.
                  </>
                ) : (
                  <>
                    Paste it over an article's <code className="font-mono text-xs">visual</code> on itspatmorgan.com, then redraw its share image with{' '}
                    <code className="font-mono text-xs">generate-writing-art.mjs --slug</code>.
                  </>
                )}
              </p>
            </Section>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <Status stats={stats} motion={chosen.motion} />
            <p className="text-xs text-muted-foreground">← → to step through patterns</p>
          </div>
        </div>
      </main>
    </div>
  );
}
