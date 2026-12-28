/** @studio-id w3xh98040tqxm2dc */
import { defineVisual } from '@module/visuals';
import { UAMark } from '@/systems/uads/components/mark';
import { BackdropCard } from '../../_components/BackdropCard';
import { paper } from '../../_components/Banner';
import { Post } from '../../_components/Post';

// An issue of the newsletter, open to be read, on the site's rules for writing. The title is a step smaller, so Unknown, the longest word in the set, has room on its right.
export const visual = defineVisual({ format: 'link-preview', status: 'selected' });

export default function Version() {
  return (
    <BackdropCard on="sand" hatch="ruled" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line={<>My newsletter on AI,<br />design and systems</>} size="6.125rem">
      <Post issue="build-a-design-os" />
    </BackdropCard>
  );
}
