/** @studio-id 0x7wpg26yyhjpvmq */
import { defineVisual, Frame } from '@module/visuals';
import { DividingField } from '@/systems/paper/components/dividing-field';
import { serif, statement } from '@/systems/paper/components/type';

// The name over the drawing the home page opens with.
export const visual = defineVisual({ format: 'share-card', type: 'feature-art' });

export default function Version() {
  return (
    <Frame format={visual.format} className="bg-background text-foreground">
      <div className="flex h-full flex-col p-14">
        <p className={`${statement} -ml-1 text-[7.25rem] leading-none`}>Patrick Morgan</p>
        <p className={`${serif} mt-5 text-[2.125rem] italic`}>A staff product designer who builds.</p>
        <div className="mt-9 min-h-0 flex-1 border border-foreground/20"><DividingField fill at={0.3} /></div>
      </div>
    </Frame>
  );
}
