/** @studio-id e75rgj9cjerpvyt7 */
import { defineVisual } from '@module/visuals';
import { UAMark } from '@/systems/uads/components/mark';
import { paper } from '../../_components/Banner';
import { Post } from '../../_components/Post';
import { Pattern, WindowCard } from '../../_components/WindowCard';

// The newsletter as what you get: an issue, open at its title and first lines, in front of the art it was published with.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <WindowCard on="sand" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line={<>My newsletter on AI,<br />design and systems</>} behind={<Pattern pattern="sphere" seed={997} settings={{ weight: 0.6 }} on="sand" className="-top-[330px] left-[385px] size-[1000px]" />}>
      <Post />
    </WindowCard>
  );
}
