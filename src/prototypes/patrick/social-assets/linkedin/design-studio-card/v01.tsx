/** @studio-id j91zs3ta1866kjzt */
import { defineVisual } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { paper } from '../../_components/Banner';

// Design Studio at night, beside the thread its product page opens with.
export const visual = defineVisual({ format: 'link-preview' });

const night = { bg: paper('night').bg, ink: paper('night').line };

export default function Version() {
  return (
    <FeaturedCard on="night" mark={<StudioMark label="" className="-ml-5 size-24" />} title={<>Design<br />Studio</>} line={<>An open-source<br />prototype sandbox</>}>
      <div className="absolute -top-[75px] -right-[60px] size-[780px]">
        <PatternArt visual={{ pattern: 'harmonograph', seed: 522, settings: { weight: 0.6, ink: 0.85 } }} colors={{ light: night, dark: night }} motion={false} pointer={false} />
      </div>
    </FeaturedCard>
  );
}
