/** @studio-id kdn5cg4tpst61jeb */
import { defineVisual } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { BackdropCard } from '../../_components/BackdropCard';
import inbox from '../../assets/design-studio.jpg';

// Design Studio at work: a prototype open in it, on the site's dots for tools. The title is a step smaller, so Unknown, the longest word in the set, has room on its right.
export const visual = defineVisual({ format: 'link-preview', status: 'selected' });

export default function Version() {
  return (
    <BackdropCard on="night" hatch="dots" mark={<StudioMark label="" className="-ml-5 size-24" />} title={<>Design<br />Studio</>} line={<>An open-source<br />prototype sandbox</>} size="6.125rem">
      <img src={inbox} alt="" className="block w-full" />
    </BackdropCard>
  );
}
