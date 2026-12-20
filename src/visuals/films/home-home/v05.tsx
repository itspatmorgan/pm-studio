/** @studio-id 5ks95qgrmt8rkwy3 */
// The same film as v04, filmed with the studio in dark mode, as the home page shows it to someone whose system is dark.
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 18.5, direction: 'Opening the prototype’s system and then its visual has no request. Ask for each, to show they’re all connected and right where you left them.', film: { 'video-screen': '/films/home-home-dark/screen-rough-v03.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: a rough cut in dark mode' />
    </Frame>
  );
}
