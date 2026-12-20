import { Link } from '@module/prototypes';
import { Field as HatchField } from '@/systems/paper/components/hatch';
import { serif } from '@/systems/paper/components/type';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/systems/paper/components/tooltip';
import { Product } from '@/systems/paper/components/work-card';
import { roles, snapshots, type Role } from '../_data/career';
import styles from './site.module.css';

// His career to scale, and nothing else until it's reached for. Hover shows the work from a job in a card that follows the cursor, as the
// hero's rows do, and a press goes to its case study, or to Work where there isn't one. Touch has no hover, so there a tap just goes.

const FIRST = 2012;
const END = 2027;
const NOW = 2026.97;
const YEARS = Array.from({ length: END - FIRST }, (_, i) => FIRST + i);
const place = (y: number) => `${((y - FIRST) / (END - FIRST)) * 100}%`;
const span = ({ dateRange }: Role) => {
  const [a, b] = dateRange.split('–');
  return [Number(a), b === 'Now' ? NOW : Number(b) + 1] as const;
};

export function Career() {
  return (
    <TooltipProvider delay={90}>
      <div className="relative pt-8">
        {YEARS.map(y => (
          <span key={y} aria-hidden="true" className="absolute inset-y-0 border-l border-foreground/12 text-[12px] leading-none text-muted-foreground tabular-nums" style={{ left: place(y) }}>
            <span className={`absolute top-0 left-1.5 ${(y - FIRST) % 2 ? 'max-lg:hidden' : ''} ${(y - FIRST) % 4 ? 'max-sm:hidden' : ''}`}>{y}</span>
          </span>
        ))}
        <ol className={`${styles.rows} relative flex flex-col gap-2.5 pb-3 md:gap-3`}>
          {[...roles].reverse().map((r, k) => {
            const [a, b] = span(r);
            const { slug, note } = snapshots[r.company];
            const now = r.dateRange.endsWith('Now');
            // The later ones have their room on the left.
            const late = a >= 2019;
            return (
              <li key={r.company}>
                <Tooltip trackCursorAxis="both">
                  {/* Only the bar and its name answer to the pointer, not the empty row around them. */}
                  <TooltipTrigger render={<Link to={slug ? `case-studies/${slug}` : 'work'} />} aria-label={`${r.company}, ${r.role}, ${r.dateRange}`} className="group pointer-events-none relative block h-11 w-full text-left md:h-[52px]">
                    <span className={`${styles.bar} pointer-events-auto absolute inset-y-0 border border-(--pen)/60`} style={{ left: place(a), width: `${((b - a) / (END - FIRST)) * 100}%`, animationDelay: `${k * 70}ms` }}>
                      <HatchField hatch="diagonal" className="size-full" />
                      <i aria-hidden="true" className={`absolute inset-0 bg-(--stock) transition-opacity duration-200 ${now ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`} />
                    </span>
                    <span className={`pointer-events-auto absolute inset-y-0 flex flex-col justify-center px-2.5 leading-tight whitespace-nowrap md:px-3.5 ${late ? 'items-end' : ''}`} style={late ? { right: `calc(100% - ${place(a)})` } : { left: place(b) }}>
                      <span className={`${serif} [white-space:nowrap]! text-[0.9375rem] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline sm:text-[1.0625rem] md:text-[1.375rem]`}>{r.company}</span>
                      <span className="text-[12px] text-muted-foreground md:text-[14px]">{r.role}</span>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={28} className={`${styles.card} ${slug ? 'w-[340px]' : 'w-[280px]'} max-w-none rounded-none border border-foreground/25 p-0 text-foreground transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none`}>
                    {slug && <div aria-hidden="true" className="relative aspect-[16/9] overflow-hidden border-b border-foreground/15"><Product of={slug} /></div>}
                    <p className={`${serif} px-4 py-3 text-[15px] leading-snug text-pretty`}>{note}</p>
                  </TooltipContent>
                </Tooltip>
              </li>
            );
          })}
        </ol>
      </div>
    </TooltipProvider>
  );
}
