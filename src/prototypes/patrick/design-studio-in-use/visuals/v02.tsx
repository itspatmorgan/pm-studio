/** @studio-id nc52k943gaa9rrda */
import { Frame, Video, defineVisual, useFormat } from '@module/visuals';

export const visual = defineVisual({ format: 'video-screen', type: 'reel', still: 20.9, direction: 'Nobody knows what ‘the street’ is. Share Rua dos Azulejos for what people can do in it: explore the historic tile designs and add a house of their own.', film: { 'video-screen': '/films/home-visuals/screen-rough-v02.mp4' } });

export default function HomeVisualsRoughCut() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      <Video format={format} film={visual.film} label='What Visuals lets you do in Design Studio: a rough cut' />
    </Frame>
  );
}
