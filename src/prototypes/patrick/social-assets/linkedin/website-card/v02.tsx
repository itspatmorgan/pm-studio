/** @studio-id 5t892qjja2n68n5a */
import { defineVisual } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { Window } from '../../_components/Window';
import homepage from '../../assets/homepage.webp';

// The site itself, open at the top of its home page.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <FeaturedCard on="paper" mark={<Mark framed={false} className="-ml-4 size-20" />} title={<>My<br />website</>} line="Work, writing and principles" words={500}>
      <div className="absolute inset-y-0 right-0 w-[680px] overflow-hidden bg-[#dccbad]"><Window image={homepage} className="top-[72px] left-[64px] w-[1000px]" /></div>
    </FeaturedCard>
  );
}
