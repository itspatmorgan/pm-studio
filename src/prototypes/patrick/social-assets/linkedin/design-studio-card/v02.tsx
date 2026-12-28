/** @studio-id 6j3zs4dkfzg9yzg0 */
import { defineVisual } from '@module/visuals';
import { StudioMark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { paper } from '../../_components/Banner';
import { Window } from '../../_components/Window';
import inbox from '../../assets/design-studio.jpg';

// Design Studio at work: a prototype open in it, in front of the thread.
export const visual = defineVisual({ format: 'link-preview' });

const night = { bg: paper('night').bg, ink: paper('night').line };

export default function Version() {
  return (
    <FeaturedCard on="night" mark={<StudioMark label="" className="-ml-5 size-24" />} title={<>Design<br />Studio</>} line="An open-source prototype sandbox" words={500}>
      <div className="absolute inset-y-0 right-0 w-[680px] overflow-hidden">
        <div className="absolute -top-[420px] -left-[200px] size-[1080px]"><PatternArt visual={{ pattern: 'harmonograph', seed: 522, settings: { weight: 0.6, ink: 0.6 } }} colors={{ light: night, dark: night }} motion={false} pointer={false} /></div>
        <Window image={inbox} className="top-[72px] left-[64px] w-[1000px]" />
      </div>
    </FeaturedCard>
  );
}
