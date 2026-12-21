/** @studio-id ns0m4yk7y6crahgz */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.8, direction: 'Smooth the transitions and be intentional about every cut, especially at 14 to 15 seconds. End on a moment that points out the payoff: the empty sky from the beginning, filled in with what was asked for.', film: { 'video-screen': '/films/home-prototypes/screen-rough-v06.mp4' } });

export default function HomePrototypesRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a prototype lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
