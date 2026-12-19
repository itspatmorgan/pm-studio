import { patrick, Portrait } from './index';

export const OnSand = () => (
  <div className="w-64 border border-(--pen) bg-(--stock) text-(--on-stock) dark:bg-background">
    <Portrait src={patrick} alt="Patrick Morgan" className="aspect-square" />
  </div>
);
