/** @studio-id t0zdq9bqxhrpg6s4 */
import { defineVisual } from '@module/visuals';
import { StudioCard } from '@/systems/uads/components/design-studio';
import { Still } from '@/systems/uads/components/theme-hooks';
import { OverBanner } from '../../_components/ReadmeBanner';

// The site's project card under the name: a close-up of what one prototype holds, large enough to read at the README's width.
export const visual = defineVisual({ format: 'link-preview' });

export default function Version() {
  return (
    <OverBanner>
      <div inert className="absolute top-[176px] left-1/2 h-[540px] w-[960px] -translate-x-1/2"><Still value><StudioCard size="card" /></Still></div>
    </OverBanner>
  );
}
