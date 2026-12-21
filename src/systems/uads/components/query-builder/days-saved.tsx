import { Field } from '../hatch';

// The days a new customer took to ask their own question, each one counted: 21 drawn, then the one that was left.

const days = Array.from({ length: 21 }, (_, day) => day);

function Row({ name, total, kept }: { name: string; total: string; kept: number }) {
  return (
    <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_3.5rem] items-center gap-x-3 text-[15px] md:grid-cols-[5rem_minmax(0,1fr)_5rem] md:gap-x-6">
      <span className="text-muted-foreground">{name}</span>
      <span aria-hidden="true" className="grid grid-cols-[repeat(21,minmax(0,1fr))] gap-[3px] md:gap-1.5">
        {days.map(day => (
          <i key={day} className={`block h-9 border md:h-14 ${day < kept ? 'border-(--pen)/60' : 'border-dashed border-foreground/20'} ${day < kept && kept === 1 ? 'bg-(--stock)' : ''}`}>
            {day < kept && kept > 1 && <Field hatch="diagonal" fine className="size-full" />}
          </i>
        ))}
      </span>
      <span className="text-right tabular-nums">{total}</span>
    </div>
  );
}

export function DaysSaved() {
  return (
    <figure aria-label="Average days from data integration to a first custom query: 21 before the builder, 1 after" className="mt-10 space-y-5 md:mt-14">
      <Row name="Before" total="21 days" kept={21} />
      <Row name="After" total="1 day" kept={1} />
    </figure>
  );
}
