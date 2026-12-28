/** @studio-id p1thx0k9wvdrxn2a */
import { defineVisual } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { BackdropCard } from '../../_components/BackdropCard';
import homepage from '../../assets/homepage.webp';

// The site itself, open at the top of its home page, on the site's hatch for work.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <BackdropCard on="paper" hatch="diagonal" mark={<Mark framed={false} className="-ml-4 size-20" />} title={<>My<br />website</>} line={<>Work, writing<br />and principles</>}>
      <img src={homepage} alt="" className="block w-full" />
    </BackdropCard>
  );
}
