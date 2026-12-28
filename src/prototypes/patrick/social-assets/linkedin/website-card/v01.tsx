/** @studio-id 67kwp303hn513p49 */
import { defineVisual } from '@module/visuals';
import { Mark } from '@/systems/uads/components/mark';
import { FeaturedCard } from '../../_components/FeaturedCard';
import { Drawing } from '../../_components/drawing';
import { oneFeather } from '../../_components/one-feather';
import { paper } from '../../_components/Banner';

// The site's name and what's on it, with the feather its home page opens on.
export const visual = defineVisual({ format: 'link-preview' });

const feather = oneFeather({ from: [0.44, 1.1], bend: [0.74, 0.84], to: [0.955, -0.02], wide: 0.24, barbs: 24 });

export default function Version() {
  return (
    <FeaturedCard on="paper" mark={<Mark framed={false} className="-ml-4 size-20" />} title="My website" line={<>Work, writing<br />and principles</>}>
      <Drawing draw={feather} sheet={paper('paper')} />
    </FeaturedCard>
  );
}
