/** @studio-id wp7ect7n41ej5yte */
import { Stage, defineVisual } from '@module/visuals';
import StudioPress from '../../../_components/StudioPress';

// The case study's press slide, whole: its headline and line above the press, since the press alone is a thin strip.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', direction: 'The site now sets this in Paper, as its own parts do. Draw it that way, from UADS.' });

export default function View() {
  return (
    <Stage format='scene' className='cs-page sc bg-background'>
      <section className='cs-slide'>
        <h2>Designers outside Sublime wanted one too</h2>
        <p>A podcast interview, a live lesson and a launch post brought Design Studio to a wider audience.</p>
        <StudioPress />
      </section>
    </Stage>
  );
}
