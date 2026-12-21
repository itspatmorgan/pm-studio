import { WorkCard, type Work } from './work-card';

const work: Work[] = ['sublime-agents', 'query-language', 'design-studio', 'expansion'];
export const All = () => <div className="grid w-full gap-10 sm:grid-cols-2">{work.map(w => <WorkCard key={w} of={w} />)}</div>;
