/** @studio-id 91apk7ejkkbf9svp */
import { defineVisual } from '@module/visuals';
import { EssayArt } from '@/systems/uads/components/essay-timeline';
import { UAMark } from '@/systems/uads/components/mark';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { WindowCard } from '../../_components/WindowCard';
import { paper } from '../../_components/Banner';

// The newsletter as its covers: the newest essays' own art, one drawing each, no two alike, in front of the thread.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  // One to a pattern, so the wall never repeats itself.
  const covers = usePublishedEssays().filter((e, i, all) => all.findIndex(o => o.pattern === e.pattern) === i).slice(0, 12);
  return (
    <WindowCard on="sand" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line={<>My newsletter on AI,<br />design and systems</>}>
      <div className="grid grid-cols-4 gap-5 p-5">
        {covers.map((e, i) => <EssayArt key={e.slug} essay={e} dark={i % 5 === 1} className="border border-[#4a3726]/45" />)}
      </div>
    </WindowCard>
  );
}
