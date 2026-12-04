import { useEffect, useState, type ComponentType } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { ThemeScope } from '#studio/systems';
import { loadExamples } from '../data/loadDocs';
import type { SystemComponentDoc } from '../docs';
import type { ThemeToken } from '../themeTokens';

// A system's cover on its card, made by one recipe from what the system has so far, in its own theme. No single screen
// stands for a system, so nobody picks one; the cover grows with the system instead:
//   nothing to draw from (just created, or only context)  no cover: the card keeps its icon tile (systemHasCover)
//   theme tokens                                           a specimen: its sans and mono faces, its colour roles
//   components with examples                              a few of them, real, under the specimen
// Drawn in the page, not a preview frame, so it costs little; the examples load only for cards near the screen.

// The components a cover prefers to show, in order, when the system has them.
const SHOWN = ['button', 'badge', 'input', 'switch', 'checkbox', 'tabs', 'toggle'];
const SWATCHES = ['--primary', '--accent', '--secondary', '--muted', '--foreground'];

export const systemHasCover = (tokens: ThemeToken[]) =>
  tokens.some(t => t.group === 'colors' || t.group === 'typography');

function useFirstExamples(system: string, components: SystemComponentDoc[], slugs: string[]) {
  const [found, setFound] = useState<{ slug: string; Component: ComponentType }[]>([]);
  const key = slugs.join(',');
  useEffect(() => {
    let live = true;
    void Promise.all(
      slugs.map(async slug => {
        const file = components.find(c => c.slug === slug)?.files.examples;
        const first = file ? (await loadExamples(system, file).catch(() => []))[0] : undefined;
        return first ? { slug, Component: first.Component } : null;
      }),
    ).then(list => live && setFound(list.filter(x => x !== null)));
    return () => {
      live = false;
    };
    // `key` stands for `slugs`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [system, components, key]);
  return found;
}

export function SystemCover({
  system,
  themeClass,
  label,
  tokens,
  components,
  aspect = 16 / 10,
}: {
  system: string;
  themeClass: string;
  label: string;
  tokens: ThemeToken[];
  components: SystemComponentDoc[];
  aspect?: number;
}) {
  const has = (name: string) => tokens.some(t => t.name === name);
  const swatches = SWATCHES.filter(has);
  const withExamples = (slug: string) => components.some(c => c.slug === slug && c.files.examples);
  const shown = SHOWN.filter(withExamples).slice(0, 3);
  const examples = useFirstExamples(system, components, shown);
  return (
    <ThemeScope
      themeClass={themeClass}
      className='pointer-events-none relative flex flex-col justify-between overflow-hidden bg-background text-foreground select-none'
      // Spacing in pixels, not the system's spacing scale, so every system's cover is laid out alike.
      style={{ aspectRatio: aspect, padding: 20 }}
      inert
      aria-hidden
    >
      <div className='flex items-start justify-between' style={{ gap: 16 }}>
        <span className='font-sans leading-none font-semibold tracking-tight' style={{ fontSize: 44 }}>
          Aa
        </span>
        <span className='font-mono text-[10px] leading-none text-muted-foreground'>{label}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {swatches.length > 0 && (
          <div className='flex' style={{ gap: 6 }}>
            {swatches.map(name => (
              <span
                key={name}
                className='border border-border'
                style={{
                  width: 20,
                  height: 20,
                  background: `var(${name})`,
                  borderRadius: 'calc(var(--radius, 0.5rem) * 0.75)',
                }}
              />
            ))}
          </div>
        )}
        {examples.length > 0 && (
          // One row of real components, cut to one line's height: an example may lay out several rows of its own.
          <div className='overflow-hidden' style={{ height: 32 }}>
            <div
              className='flex origin-top-left scale-[0.8] items-start whitespace-nowrap [mask-image:linear-gradient(to_right,black_75%,transparent)]'
              style={{ width: '125%', gap: 12 }}
            >
              {examples.map(({ slug, Component }) => (
                <div key={slug} className='flex shrink-0 items-center' style={{ gap: 8 }}>
                  <ErrorBoundary fallback={null}>
                    <Component />
                  </ErrorBoundary>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ThemeScope>
  );
}
