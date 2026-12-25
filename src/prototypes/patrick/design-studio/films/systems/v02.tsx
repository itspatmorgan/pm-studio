/** @studio-id p15zhxgsxznf8h38 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.9, direction: 'Say what really happens: the primary color changes in the design system, and the prototype assigned to it inherits the change. It doesn’t ‘belong to the street’. Specific, as a designer would say it, without naming tokens.', film: { 'video-screen': '/films/home-systems/screen-rough-v02.mp4' } });

export default function HomeSystemsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What a design system lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
