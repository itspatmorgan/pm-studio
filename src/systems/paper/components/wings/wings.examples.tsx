import { Wings } from './wings';

export const AsTheyLift = () => (
  <div className="grid w-full gap-4">
    {[0, 0.5, 1].map(at => <div key={at} className="h-[360px] overflow-hidden border border-foreground/20"><Wings at={at} /></div>)}
  </div>
);
