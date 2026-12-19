import { DividingField } from './dividing-field';

export const AsItDivides = () => (
  <div className="grid w-full gap-4">
    {[0, 0.4, 1].map(at => <div key={at} className="h-[200px] border border-foreground/20"><DividingField fill at={at} /></div>)}
  </div>
);
