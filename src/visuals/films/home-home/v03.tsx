/** @studio-id re580rd4tsytkh6v */
// The same film as v02, filmed with the studio in dark mode, as the home page shows it to someone whose system is dark.
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 16.4, direction: 'Ask for the last prototype, not ‘the street’. The scroll down to the rest of the work is random: land back on Home with the prototype right there, scroll back up, and rest.', film: { 'video-screen': '/films/home-home-dark/screen-rough-v02.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: a rough cut in dark mode' />
    </Frame>
  );
}
