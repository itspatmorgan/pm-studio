import { useRef } from 'react';
import { useDark } from '../theme-hooks';
import { EssayArt, EssayTimeline, everyEssay } from '.';

export const Named = () => <div className="w-full pt-16"><EssayTimeline lit={3} picks={[3, 6, 8]} /></div>;

export const Art = () => {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  return <div ref={root} className="grid w-full grid-cols-4 gap-6">{everyEssay.slice(0, 4).map(e => <EssayArt key={e.slug} essay={e} dark={dark} plays className="border border-foreground/20" />)}</div>;
};
