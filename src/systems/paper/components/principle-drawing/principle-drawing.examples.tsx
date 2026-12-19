import { caption } from '../type';
import { PrincipleDrawing, PrincipleSheet, principles } from './index';

export const Four = () => (
  <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
    {[10, 5, 32, 49].map(i => (
      <div key={i}>
        <PrincipleDrawing i={i} className="grid aspect-square place-items-center border border-foreground/20" />
        <p className={`${caption} mt-3`}>{principles[i].title}</p>
      </div>
    ))}
  </div>
);

export const AllFifty = () => (
  <div className="grid w-full grid-cols-5 gap-2 sm:grid-cols-10">
    {principles.map((p, i) => <PrincipleSheet key={p.title} i={i} t={0.85} className="w-full border border-foreground/20 p-1 text-(--pen)" />)}
  </div>
);
