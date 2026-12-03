/** @studio-id qrfnm5n8rv3snrg2 */
import { Stage, defineVisual } from '@module/visuals';
import { QueryBuilderDemo } from '@/systems/website/components/query-builder';

// The case study's hero, under its title and brief.
export const visual = defineVisual({ format: 'scene', family: 'case-study-scene', status: 'selected' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page bg-background'>
      <QueryBuilderDemo />
    </Stage>
  );
}
