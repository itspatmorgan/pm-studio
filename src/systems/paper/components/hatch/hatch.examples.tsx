import { Cast, Field, type Hatch } from './hatch';

const key: [Hatch, string][] = [['diagonal', 'Work'], ['dots', 'Tools'], ['grid', 'Projects'], ['ruled', 'Writing'], ['cross', 'People'], ['plumes', 'Growth']];
export const Key = () => (
  <div className="flex flex-wrap gap-5">
    {key.map(([hatch, name]) => (
      <div key={hatch}>
        <Field hatch={hatch} className="size-32" />
        <p className="mt-3 text-[14px]">{name}</p>
      </div>
    ))}
  </div>
);

export const Shadow = () => (
  <div className="relative h-32 w-64">
    <Cast hatch="diagonal" />
    <div className="relative size-full border border-foreground/20 bg-background" />
  </div>
);
