import { useRef } from 'react';
import { useDark } from '../theme-hooks';
import { EssayArt, EssaysProvider, EssayTimeline, sampleEssays } from './';

export const Named = () => <EssaysProvider essays={sampleEssays}><div className="w-full pt-16"><EssayTimeline lit={1} picks={[1, 3]} /></div></EssaysProvider>;

export const Art = () => {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  return <div ref={root} className="grid w-full grid-cols-4 gap-6">{sampleEssays.map(e => <EssayArt key={e.slug} essay={e} dark={dark} plays className="border border-(--line)" />)}</div>;
};
