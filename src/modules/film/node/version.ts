// The view a round of a video is reviewed on, as a version of a visual (Visuals): the file's text, for make.ts to write.
import type { Stage } from './rounds.ts';

/** The Visuals format each shape is drawn at. */
const FORMAT: Record<string, string> = { wide: 'slide', screen: 'video-screen', square: 'social-square', tall: 'story' };

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&').replace(/\s+/g, ' ').trim()}'`;

export function versionSource({ name, stage, shape, about, still, type, note, up, made }: { name: string; stage: Stage; shape: string; about: string; still: number; type?: string; note?: string; up: string; made: string }) {
  const board = stage === 'storyboard';
  return `// Made with: pnpm film ${made} --add. Its next version is made the same way, from its script, not by copying this file.
import { ${board ? 'Storyboard' : 'Video'} } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '${up}/hosted-media/videos/${name}.${board ? 'json?url' : 'mp4'}';${board ? '' : `
import poster from '${up}/hosted-media/videos/${name}.jpg';`}

export const visual = defineVisual({ format: '${FORMAT[shape]}'${type ? `, type: '${type}'` : ''}${board ? '' : `, still: ${still}`}${note ? `, note: ${quoted(note)}` : ''} });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      ${board ? '<Storyboard src={video} size={formatOf(format)} />' : `<Video src={video} poster={poster} size={formatOf(format)} still={visual.still} label={${quoted(`${about}: the ${stage}`)}} />`}
    </Frame>
  );
}
`;
}
