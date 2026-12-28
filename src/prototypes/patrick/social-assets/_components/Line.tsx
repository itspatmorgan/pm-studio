import { Frame, type FormatId } from '@module/visuals';
import { statement } from '@/systems/uads/components/type';
import { paper } from './Banner';
import { Texture } from './Texture';

// The line his homepage opens with, and nothing else. The hatch is where both sites put the photo, and the words start clear of it on a phone too.
export function Line({ format }: { format: FormatId }) {
  const { bg, words } = paper('paper');
  return (
    <Frame format={format} style={{ background: bg, color: words }}>
      <Texture hatch="diagonal" on="paper" className="absolute inset-y-0 left-0 w-[504px] border-r border-[#4a3726]/35" />
      <p className={`${statement} absolute inset-y-0 right-0 left-[568px] flex items-center text-[88px] leading-[1.08]`}><span>A staff product designer<br />who builds.</span></p>
    </Frame>
  );
}
