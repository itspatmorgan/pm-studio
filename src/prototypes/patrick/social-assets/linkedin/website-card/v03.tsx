/** @studio-id ntg9hrjtwqcnbdsm */
import { defineVisual } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { WindowCard } from '../../_components/WindowCard';
import homepage from '../../assets/homepage.webp';

// The site itself, open at the top of its home page, in front of the thread.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <WindowCard on="paper" mark={<Mark framed={false} className="-ml-4 size-20" />} title={<>My<br />website</>} line={<>Work, writing<br />and principles</>}>
      <img src={homepage} alt="" className="block w-full" />
    </WindowCard>
  );
}
