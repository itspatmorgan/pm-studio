/** @studio-id e6362bwvktam2hww */
import { defineVisual, Frame } from '@module/visuals';
import { patrick, Portrait } from '@/systems/uads/components/portrait';
import { serif, statement } from '@/systems/uads/components/type';

// The portrait at full height beside the name, for a link a person sends about themself. itspatmorgan.com's home card.
export const visual = defineVisual({ format: 'share-card', type: 'share-card', status: 'selected', published: { at: 'the link preview for itspatmorgan.com' } });

export default function Version() {
  return (
    <Frame format={visual.format} className="bg-background text-foreground">
      <div className="flex h-full">
        <div className="flex flex-1 flex-col justify-end p-14">
          <p className={`${statement} -ml-1 text-[7.25rem] leading-[0.92]`}>Patrick<br />Morgan</p>
          <p className={`${serif} mt-8 text-[2rem] italic`}>A staff product designer who builds.</p>
        </div>
        <div className="aspect-square h-full border-l border-(--pen) bg-(--stock) text-(--on-stock) dark:bg-background dark:text-(--pen)"><Portrait src={patrick} alt="" className="size-full" /></div>
      </div>
    </Frame>
  );
}
