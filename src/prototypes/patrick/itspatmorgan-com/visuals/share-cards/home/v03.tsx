/** @studio-id rbse07x0b0ghq7m5 */
import { defineVisual, Frame } from '@module/visuals';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { serif, statement } from '@/systems/uads/components/type';

// The name beside the portrait, for a link a person sends about themself, with the portrait Home has now and his line as it's set there.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com and /links' });

export default function Version() {
  return (
    <Frame format={visual.format} className="bg-background text-foreground">
      <div className="flex h-full">
        <div className="flex flex-1 flex-col justify-end p-14">
          <p className={`${statement} -ml-1 text-[7.25rem] leading-[1.04]`}>Patrick<br />Morgan</p>
          <p className={`${serif} mt-6 text-[2rem] italic`}>A staff product designer who builds.</p>
        </div>
        <div inert className="aspect-square h-full border-l border-(--line) bg-(--stock)"><PrintedPortrait alt="" className="size-full" /></div>
      </div>
    </Frame>
  );
}
