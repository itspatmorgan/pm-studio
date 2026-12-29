// The view a round of a film is reviewed on, as a version of a visual (Visuals): the file's text, for make.ts to write.
import type { Stage } from './rounds.ts';

/** The Visuals format each shape is drawn at. */
const FORMAT: Record<string, string> = { wide: 'slide', screen: 'video-screen', square: 'social-square', tall: 'story' };

export function versionSource({ name, stage, shape, title, type, length, up }: { name: string; stage: Stage; shape: string; title: string; type?: string; length: number; up: string }) {
  const board = stage === 'storyboard';
  const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;
  // Close to the end, where a film rests.
  const still = board ? '' : `, still: ${Math.round(length * 9) / 10}`;
  return `import { ${board ? 'Storyboard' : 'Film'} } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '${up}/hosted-media/films/${name}.${board ? 'json?url' : 'mp4'}';

export const visual = defineVisual({ format: '${FORMAT[shape]}'${type ? `, type: '${type}'` : ''}${still} });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      ${board ? '<Storyboard src={film} size={formatOf(format)} />' : `<Film src={film} size={formatOf(format)} still={visual.still} label={${quoted(`${title}: the ${stage}`)}} />`}
    </Frame>
  );
}
`;
}
