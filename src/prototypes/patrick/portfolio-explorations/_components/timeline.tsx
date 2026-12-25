import { roles } from './content';

// The career as one quiet line, in Tufte's manner: a year axis, a hairline, and a mark for each role, labeled
// above and below in turn so nothing collides. On phones it becomes a short list with dotted leaders.

const START = 2012;
const END = 2027;
const NOW = 2026;

function span(years: string) {
  const [a, b] = years.split('–');
  return [Number(a), b === 'Now' ? NOW : Number(b)] as const;
}

const pct = (year: number) => ((year - START) / (END - START)) * 100;

export function Timeline({ className = '' }: { className?: string }) {
  const ordered = [...roles].reverse();
  return (
    <figure className={className}>
      <div className="relative hidden h-[112px] sm:block" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/20" />
        {ordered.map((r, i) => {
          const [a, b] = span(r.years);
          const up = i % 2 === 0;
          return (
            <div key={r.company} className="absolute top-1/2" style={{ left: `${pct(a)}%`, width: `${pct(b + 1) - pct(a)}%` }}>
              <div className="-mt-[2px] h-[4px] rounded-[1px] bg-foreground" />
              <p className={`absolute left-0 text-[12px] leading-tight whitespace-nowrap ${up ? 'bottom-4' : 'top-4'}`}>
                <span className="block">{r.company}</span>
                <span className="block font-mono text-[10px] text-muted-foreground">{r.years}</span>
              </p>
            </div>
          );
        })}
      </div>
      <ol className="text-[13px] sm:sr-only" aria-label="Roles">
        {roles.map(r => (
          <li key={r.company} className="flex items-baseline gap-2 py-[3px]">
            <span className="shrink-0">{r.company}</span>
            <span className="min-w-4 flex-1 -translate-y-[3px] border-b border-dotted border-foreground/25" aria-hidden="true" />
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{r.years}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
