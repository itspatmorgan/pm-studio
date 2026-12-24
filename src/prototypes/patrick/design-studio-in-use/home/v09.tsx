/** @studio-id 3mrzcs0fzcr0w3q7 */
// The same film as v08, filmed with the studio in dark mode, as the home page shows it to someone whose system is dark.
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.6, film: { 'video-screen': '/films/home-home-dark/screen.mp4' } });

export default function HomeHomeRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Home lets you do in Design Studio: the final cut in dark mode' />
    </Frame>
  );
}
