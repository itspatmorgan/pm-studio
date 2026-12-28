/** @studio-id awqhv2mwsa5brz42 */
import { defineVisual } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { paper } from '../../_components/Banner';
import { Drawing } from '../../_components/drawing';
import { planBehind } from '../../_components/plan-behind';
import { WindowCard } from '../../_components/WindowCard';
import homepage from '../../assets/homepage.webp';

// The site itself, open at the top of its home page, in front of a plan.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <WindowCard on="paper" mark={<Mark framed={false} className="-ml-4 size-20" />} title={<>My<br />website</>} line={<>Work, writing<br />and principles</>} behind={<Drawing draw={planBehind} sheet={paper('paper')} className="absolute top-0 left-[500px] max-h-[330px] max-w-[700px]" />}>
      <img src={homepage} alt="" className="block w-full" />
    </WindowCard>
  );
}
