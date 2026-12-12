import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/systems/website/components/button';
import { Tabs, TabsList, TabsTrigger } from '@/systems/website/components/tabs';
import { HugeiconsIcon, RefreshIcon } from '@/systems/website/libraries/icons';
import {
  PatternCanvas,
  createPatternRenderer,
  patternById,
  patterns,
  type PatternRenderer,
  type RenderMode,
  type RenderStats,
  type Theme,
} from '@/systems/website/components/pattern-engine';

// Patterns: the WebGL pattern engine in @itspatmorgan/kit. Pick a pattern and see it dark or light, standard or ASCII,
// moving or still, with the meter reading what each frame costs on this device. Sheet shows every pattern at once.

const GROUPS: { label: string; ids: string[] }[] = [
  { label: 'Fields', ids: ['contours', 'ripples', 'field', 'planet'] },
  { label: 'Growth', ids: ['reaction-diffusion', 'cells', 'cracks', 'subdivision'] },
  { label: 'Long exposure', ids: ['attractor', 'attractor-3d', 'harmonograph', 'sphere'] },
  { label: 'Lines and tiles', ids: ['streamlines', 'ridgelines', 'truchet', 'iso-cells'] },
];

export interface PatternSettings {
  pattern: string;
  seed: number;
  theme: Theme;
  mode: RenderMode;
  motion: boolean;
}

export function settingsFromSearch(search: URLSearchParams): PatternSettings {
  const seed = Number(search.get('seed'));
  return {
    pattern: patternById(search.get('pattern') ?? '') ? search.get('pattern')! : 'contours',
    seed: Number.isInteger(seed) && seed > 0 ? seed : 207,
    theme: search.get('theme') === 'light' ? 'light' : 'dark',
    mode: search.get('mode') === 'ascii' ? 'ascii' : 'standard',
    motion: search.get('motion') !== '0',
  };
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)} aria-label={label}>
      <TabsList className="w-full">
        {options.map((o) => (
          <TabsTrigger key={o.value} value={o.value}>{o.label}</TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 text-[13px] text-muted-foreground">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="border-b border-border px-6 py-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Meter({ stats, motion }: { stats: RenderStats | null; motion: boolean }) {
  const cells: [string, string][] = [
    ['fps', stats?.playing ? String(Math.round(stats.fps)) : motion ? '–' : 'still'],
    ['JS ms/frame', stats?.js ? stats.js.toFixed(2) : '–'],
    ['GPU ms/frame', stats?.gpu == null ? 'n/a' : stats.gpu.toFixed(2)],
    ['Engine', stats?.engine ?? '–'],
    ['Pixels', stats ? `${stats.width}×${stats.height}` : '–'],
  ];
  return (
    <dl className="grid grid-cols-3 gap-x-4 gap-y-3">
      {cells.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs text-muted-foreground">{k}</dt>
          <dd className="mt-0.5 font-mono text-base tabular-nums text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Every pattern's still in the current settings, drawn one after another on one offscreen canvas. */
function Sheet({ settings, onPick }: { settings: PatternSettings; onPick: (id: string) => void }) {
  const [images, setImages] = useState<Record<string, string>>({});
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!holder.current) return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;left:-10000px;top:0;width:600px;height:315px';
    holder.current.appendChild(canvas);
    let cancelled = false;
    let renderer: PatternRenderer | null = null;
    setImages({});
    // One pattern per frame, so the page stays responsive while the sheet fills in.
    const queue = [...patterns];
    const next = () => {
      const pattern = queue.shift();
      if (cancelled || !pattern) return;
      if (!renderer) renderer = createPatternRenderer(canvas, { pattern, seed: settings.seed, theme: settings.theme, mode: settings.mode, motion: false, pointer: false, maxPixelRatio: 2 });
      else renderer.set({ pattern });
      renderer.renderAt();
      const url = canvas.toDataURL('image/jpeg', 0.9);
      setImages((prev) => ({ ...prev, [pattern.id]: url }));
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
    return () => {
      cancelled = true;
      renderer?.dispose();
      canvas.remove();
    };
  }, [settings.seed, settings.theme, settings.mode]);

  return (
    <div ref={holder} className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
      {patterns.map((p) => (
        <button key={p.id} type="button" onClick={() => onPick(p.id)} className="group text-left">
          <div className={['aspect-[1200/630] overflow-hidden rounded-md border bg-muted', p.id === settings.pattern ? 'border-foreground' : 'border-border group-hover:border-muted-foreground'].join(' ')}>
            {images[p.id] && <img src={images[p.id]} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="mt-1.5 text-[13px] text-muted-foreground group-hover:text-foreground">{p.label}</div>
        </button>
      ))}
    </div>
  );
}

export default function PatternsTool({ initial }: { initial: PatternSettings }) {
  const [settings, setSettings] = useState(initial);
  const [view, setView] = useState<'single' | 'sheet'>('single');
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [replay, setReplay] = useState(0);
  const renderer = useRef<PatternRenderer | null>(null);
  const pattern = patternById(settings.pattern)!;
  const set = useCallback((patch: Partial<PatternSettings>) => setSettings((s) => ({ ...s, ...patch })), []);

  const download = () => {
    const r = renderer.current, canvas = document.querySelector<HTMLCanvasElement>('[data-pattern-stage] canvas');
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
    <div className="flex h-full min-h-0 flex-col md:flex-row">
      <aside className="flex max-h-[55dvh] min-h-0 shrink-0 flex-col overflow-y-auto border-b border-border md:max-h-none md:w-[340px] md:border-r md:border-b-0">
        <Section title="Pattern">
          <div className="space-y-4">
            {GROUPS.map((g) => (
              <div key={g.label}>
                <div className="mb-1.5 text-xs text-muted-foreground">{g.label}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {g.ids.map((id) => (
                    <Button key={id} size="sm" variant={id === settings.pattern ? 'default' : 'outline'} onClick={() => set({ pattern: id })} aria-pressed={id === settings.pattern} className="justify-start">
                      {patternById(id)!.label}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Row label="Seed">
            <div className="flex gap-1.5">
              <input
                type="number" min={1} max={999} value={settings.seed}
                onChange={(e) => { const v = Math.round(Number(e.target.value)); if (v > 0) set({ seed: v }); }}
                className="h-8 w-full min-w-0 rounded-lg border border-border bg-background px-2.5 font-mono text-sm text-foreground"
                aria-label="Seed"
              />
              <Button size="icon" variant="outline" aria-label="New seed" title="New seed" onClick={() => set({ seed: 1 + Math.floor(Math.random() * 999) })}>
                <HugeiconsIcon icon={RefreshIcon} />
              </Button>
            </div>
          </Row>
        </Section>
        <Section title="Display">
          <Row label="Motion"><Segmented label="Motion" value={settings.motion ? 'on' : 'off'} options={[{ value: 'on', label: 'Moving' }, { value: 'off', label: 'Still' }]} onChange={(v) => set({ motion: v === 'on' })} /></Row>
          <Row label="Theme"><Segmented label="Theme" value={settings.theme} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} onChange={(theme) => set({ theme })} /></Row>
          <Row label="Rendering"><Segmented label="Rendering" value={settings.mode} options={[{ value: 'standard', label: 'Standard' }, { value: 'ascii', label: 'ASCII' }]} onChange={(mode) => set({ mode })} /></Row>
        </Section>
        <Section title="Performance">
          <Meter stats={view === 'single' ? stats : null} motion={settings.motion} />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Measured on this device while the pattern plays. GPU time shows where the browser reports it (Chrome on most desktops).
          </p>
        </Section>
        <Section title="Export">
          <Button variant="outline" className="w-full" onClick={download} disabled={view !== 'single'}>Download PNG</Button>
        </Section>
      </aside>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-6 pt-5">
          <Segmented label="View" value={view} options={[{ value: 'single', label: 'Pattern' }, { value: 'sheet', label: 'Sheet' }]} onChange={setView} />
          {view === 'single' && (
            <Button size="sm" variant="ghost" onClick={() => setReplay((n) => n + 1)}>
              <HugeiconsIcon icon={RefreshIcon} data-icon="inline-start" />
              Replay
            </Button>
          )}
        </div>
        {view === 'single' ? (
          <div className="flex flex-1 flex-col justify-center px-6 py-6">
            <div data-pattern-stage className="aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
              <PatternCanvas key={replay} {...settings} renderer={renderer} onStats={setStats} label={`${pattern.label}: ${pattern.motion}`} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{pattern.motion}</p>
          </div>
        ) : (
          <div className="px-6 py-6">
            <Sheet settings={settings} onPick={(id) => { set({ pattern: id }); setView('single'); }} />
          </div>
        )}
      </main>
    </div>
  );
}
