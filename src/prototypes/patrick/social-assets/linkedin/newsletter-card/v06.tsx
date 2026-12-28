/** @studio-id mpxcm9er5xzzej19 */
import { defineVisual } from '@module/visuals';
import { UAMark } from '@/systems/uads/components/mark';
import { BackdropCard } from '../../_components/BackdropCard';
import { paper } from '../../_components/Banner';
import { Post } from '../../_components/Post';

// An issue of the newsletter, open to be read, on the site's rules for writing.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <BackdropCard on="sand" hatch="ruled" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line={<>My newsletter on AI,<br />design and systems</>}>
      <Post issue="your-instructions-now-run-like-code" />
    </BackdropCard>
  );
}
