import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/systems/website/components/button';
import { Tabs, TabsList, TabsTrigger } from '@/systems/website/components/tabs';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Download04Icon, HugeiconsIcon, RefreshIcon, ShuffleIcon } from '@/systems/website/libraries/icons';
import {
  PatternCanvas,
  createPatternRenderer,
  patternById,
  type Pattern,
  type PatternRenderer,
  type RenderMode,
  type RenderStats,
  type Theme,
} from '@/systems/website/components/pattern-engine';

// Patterns: the WebGL pattern engine in @itspatmorgan/kit.
// One screen, three parts: the library on the left shows every pattern as it looks in the current settings, so
// comparing is just looking; the stage shows the chosen one live, to watch and touch; the bar under it holds the
// settings that apply to all of them, and a status line reads what the live one costs on this device.

const GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Fields', ids: ['contours', 'ripples', 'field', 'planet'] },
  { label: 'Growth', ids: ['reaction-diffusion', 'cells', 'cracks', 'subdivision'] },
  { label: 'Long exposure', ids: ['attractor', 'attractor-3d', 'harmonograph', 'sphere'] },
  { label: 'Lines and tiles', ids: ['streamlines', 'ridgelines', 'truchet', 'iso-cells'] },
];
const ORDER = GROUPS.flatMap((g) => g.ids);

export interface PatternSettings {
  pattern: string;
  seed: number;
  /** Null follows Studio's own light or dark mode until a theme is picked. */
  theme: Theme | null;
  mode: RenderMode;
  motion: boolean;
}

export function settingsFromSearch(search: URLSearchParams): PatternSettings {
  const seed = Number(search.get('seed'));
  return {
    pattern: patternById(search.get('pattern') ?? '') ? search.get('pattern')! : 'contours',
    seed: Number.isInteger(seed) && seed > 0 ? seed : 207,
    theme: search.get('theme') === 'light' || search.get('theme') === 'dark' ? (search.get('theme') as Theme) : null,
    mode: search.get('render') === 'ascii' ? 'ascii' : 'standard',
    motion: search.get('motion') !== '0',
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

/** Stills of every pattern in the current settings, drawn one per frame on one offscreen canvas. */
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
      if (!renderer) renderer = createPatternRenderer(canvas, { pattern, seed, theme, mode, motion: false, pointer: false });
      else renderer.set({ pattern });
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

function Library({ settings, onPick }: { settings: PatternSettings & { theme: Theme }; onPick: (id: string) => void }) {
  const images = useThumbnails(settings.seed, settings.theme, settings.mode);
  return (
    <nav aria-label="Patterns" className="space-y-5 p-4">
      {GROUPS.map((g) => (
        <div key={g.label}>
          <h2 className="mb-2 px-1 text-xs text-muted-foreground">{g.label}</h2>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
            {g.ids.map((id) => {
              const active = id === settings.pattern;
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

export default function PatternsTool({ initial }: { initial: PatternSettings }) {
  const [chosen, setSettings] = useState(initial);
  const root = useRef<HTMLDivElement>(null);
  const studioDark = useDark(root);
  const settings = { ...chosen, theme: chosen.theme ?? (studioDark ? 'dark' : 'light') } as PatternSettings & { theme: Theme };
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [replay, setReplay] = useState(0);
  const [seedText, setSeedText] = useState(String(initial.seed));
  const renderer = useRef<PatternRenderer | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pattern = patternById(settings.pattern)!;
  const set = useCallback((patch: Partial<PatternSettings>) => setSettings((s) => ({ ...s, ...patch })), []);

  // ← and → step through the library, so patterns can be compared in place.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      setSettings((s) => {
        const i = ORDER.indexOf(s.pattern) + (e.key === 'ArrowRight' ? 1 : -1);
        return { ...s, pattern: ORDER[(i + ORDER.length) % ORDER.length] };
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const download = () => {
    const r = renderer.current;
    const canvas = stage.current?.querySelector('canvas');
    if (!r || !canvas) return;
    // The canvas keeps no frame between draws, so draw one and read it in the same moment.
    if (settings.motion) r.renderAt(r.time);
    else r.renderAt();
    const a = document.createElement('a');
    a.download = `${settings.pattern}-${settings.seed}-${settings.theme}${settings.mode === 'ascii' ? '-ascii' : ''}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div ref={root} className="flex h-full min-h-0 flex-col-reverse md:flex-row">
      <aside className="max-h-[45dvh] min-h-0 shrink-0 overflow-y-auto border-t border-border md:max-h-none md:w-[300px] md:border-t-0 md:border-r">
        <Library settings={settings} onPick={(id) => set({ pattern: id })} />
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
              <Button size="icon" variant="ghost" aria-label="Download PNG" title="Download this frame as PNG" onClick={download}>
                <HugeiconsIcon icon={Download04Icon} />
              </Button>
            </div>
          </div>

          <div ref={stage} className="aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
            <PatternCanvas key={replay} {...settings} renderer={renderer} onStats={setStats} label={`${pattern.label}: ${pattern.motion}`} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Segmented label="Motion" value={settings.motion ? 'on' : 'off'} options={[{ value: 'on', label: 'Moving' }, { value: 'off', label: 'Still' }]} onChange={(v) => set({ motion: v === 'on' })} />
            <Segmented label="Theme" value={settings.theme} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} onChange={(theme) => set({ theme })} />
            <Segmented label="Rendering" value={settings.mode} options={[{ value: 'standard', label: 'Standard' }, { value: 'ascii', label: 'ASCII' }]} onChange={(mode) => set({ mode })} />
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <Status stats={stats} motion={settings.motion} />
            <p className="text-xs text-muted-foreground">← → to step through patterns</p>
          </div>
        </div>
      </main>
    </div>
  );
}
