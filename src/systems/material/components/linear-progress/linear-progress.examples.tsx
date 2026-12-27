import { LinearProgress } from './linear-progress';

export const PartWay = () => <LinearProgress value={40} label="Painting your tile" className="max-w-sm" />;

export const AlmostDone = () => <LinearProgress value={90} label="Laying the tiles" className="max-w-sm" />;
