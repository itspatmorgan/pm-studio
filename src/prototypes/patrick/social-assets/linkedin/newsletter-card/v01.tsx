/** @studio-id 81ndc973d291bag1 */
import { defineVisual } from '@module/visuals';
import { UAMark } from '@/systems/uads/components/mark';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { paper } from '../../_components/Banner';

// Unknown Arts on sand, with the planet that covers "Design Studio is yours to try".
export const visual = defineVisual({ format: 'link-preview' });

const sand = { bg: paper('sand').bg, ink: paper('sand').line };

export default function Version() {
  return (
    <FeaturedCard on="sand" mark={<UAMark color={paper('sand').words} height={52} />} title={<>Unknown<br />Arts</>} line={<>My newsletter on AI,<br />design and systems</>}>
      <div className="absolute inset-y-0 -right-36 left-36"><PatternArt visual={{ pattern: 'planet', seed: 397, settings: {} }} colors={{ light: sand, dark: sand }} motion={false} pointer={false} /></div>
    </FeaturedCard>
  );
}
