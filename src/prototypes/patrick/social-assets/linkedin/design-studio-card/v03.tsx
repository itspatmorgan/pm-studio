/** @studio-id b1ws4n2y4cd1vhc5 */
import { defineVisual } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { WindowCard } from '../../_components/WindowCard';
import inbox from '../../assets/design-studio.jpg';

// Design Studio at work: a prototype open in it, in front of the thread.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <WindowCard on="night" mark={<StudioMark label="" className="-ml-5 size-24" />} title={<>Design<br />Studio</>} line={<>An open-source<br />prototype sandbox</>}>
      <img src={inbox} alt="" className="block w-full" />
    </WindowCard>
  );
}
