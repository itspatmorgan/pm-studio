/** @studio-id tcqjeerxp4xxnv57 */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.4, direction: 'Ask for the last prototype, not ‘the street’. The scroll down to the rest of the work is random: land back on Home with the prototype right there, scroll back up, and rest.', film: { 'video-screen': '/films/home-home/screen-rough-v02.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
