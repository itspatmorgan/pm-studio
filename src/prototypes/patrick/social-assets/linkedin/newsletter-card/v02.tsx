/** @studio-id 2rf4n17kdvt8d9wk */
import { defineVisual } from '@module/visuals';
import { EssayArt } from '@/systems/uads/components/essay-timeline';
import { UAMark } from '@/systems/uads/components/mark';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { paper } from '../../_components/Banner';

// The newsletter as its covers: the newest essays' own art, one drawing each, no two alike.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  // One to a pattern, so the wall never repeats itself.
  const covers = usePublishedEssays().filter((e, i, all) => all.findIndex(o => o.pattern === e.pattern) === i).slice(0, 9);
  return (
    <FeaturedCard on="sand" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line="My newsletter on AI, design and systems" words={540}>
      <div className="absolute -top-16 right-[-28px] grid w-[660px] grid-cols-3 gap-4">
        {covers.map((e, i) => <EssayArt key={e.slug} essay={e} dark={i % 4 === 1} className="border border-[#4a3726]/45" />)}
      </div>
    </FeaturedCard>
  );
}
