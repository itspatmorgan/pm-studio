import type { ReactNode } from 'react';
import { ThemeScope } from '#studio/systems';
import type { ThemeToken } from '../themeTokens';

// A system's cover on its card: the system's own `cover` from intro.tsx when it has one, drawn in its theme; otherwise a
// specimen made from its declared tokens (its typeface, its colours, its radius), so every system has a face without
// anyone drawing one. Drawn in the page, not a preview frame, so a long index costs no more than its cards.
export function SystemCover({
  themeClass,
  label,
  tokens,
  cover,
  aspect = 16 / 10,
}: {
  themeClass: string;
  label: string;
  tokens: ThemeToken[];
  cover?: ReactNode;
  aspect?: number;
}) {
  const has = (name: string) => tokens.some(t => t.name === name);
  const swatches = ['--primary', '--secondary', '--accent', '--muted', '--foreground'].filter(has);
  return (
    <ThemeScope themeClass={themeClass} className='relative overflow-hidden bg-background text-foreground' style={{ aspectRatio: aspect }}>
      {cover ?? (
        <div className='flex h-full flex-col justify-between p-5'>
          <div className='flex items-start justify-between gap-4'>
            <span className='font-sans leading-none font-semibold tracking-tight' style={{ fontSize: 48 }}>Aa</span>
            <span className='font-mono text-[10px] leading-none text-muted-foreground'>{label}</span>
          </div>
          <div className='grid gap-3'>
            <div className='flex gap-1.5'>
              {swatches.map(name => (
                <span
                  key={name}
                  className='size-6 border border-border'
                  style={{ background: `var(${name})`, borderRadius: 'var(--radius, 0.5rem)' }}
                />
              ))}
            </div>
            <div className='flex items-center gap-2'>
              <span
                className='bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground'
                style={{ borderRadius: 'var(--radius, 0.5rem)' }}
              >
                Primary
              </span>
              <span
                className='border border-border px-3 py-1.5 text-xs font-medium'
                style={{ borderRadius: 'var(--radius, 0.5rem)' }}
              >
                Secondary
              </span>
            </div>
          </div>
        </div>
      )}
    </ThemeScope>
  );
}
