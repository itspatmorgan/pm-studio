/** @studio-id z9p3akb04b0rwjm9 */
import { defineVisual } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { BackdropCard } from '../../_components/BackdropCard';
import inbox from '../../assets/design-studio.jpg';

// Design Studio at work: a prototype open in it, on the site's dots for tools.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <BackdropCard on="night" hatch="dots" mark={<StudioMark label="" className="-ml-5 size-24" />} title={<>Design<br />Studio</>} line={<>An open-source<br />prototype sandbox</>}>
      <img src={inbox} alt="" className="block w-full" />
    </BackdropCard>
  );
}
