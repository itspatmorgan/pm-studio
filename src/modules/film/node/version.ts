// The view a round of a film is reviewed on, as a version of a visual (Visuals): the file's text, for make.ts to write.
import type { Stage } from './rounds.ts';

/** The Visuals format each shape is drawn at. */
const FORMAT: Record<string, string> = { wide: 'slide', screen: 'video-screen', square: 'social-square', tall: 'story' };

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&').replace(/\s+/g, ' ').trim()}'`;

/** A version's file with what was said about it as its direction, which Visuals shows beside it. */
export function noted(source: string, note: string) {
  const declared = /defineVisual\(\{([\s\S]*?),?\s*\}\)/.exec(source);
  if (!declared) throw new Error('The round before has no defineVisual to keep a note in.');
  if (/\bdirection:/.test(declared[1])) throw new Error('The round before already has a direction. Add to it in its file, and leave out --note.');
  return source.replace(declared[0], () => `defineVisual({${declared[1]}, direction: ${quoted(note)} })`);
}

export function versionSource({ name, stage, shape, about, still, type, up }: { name: string; stage: Stage; shape: string; about: string; still: number; type?: string; up: string }) {
  const board = stage === 'storyboard';
  return `import { ${board ? 'Storyboard' : 'Film'} } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import film from '${up}/hosted-media/films/${name}.${board ? 'json?url' : 'mp4'}';

export const visual = defineVisual({ format: '${FORMAT[shape]}'${type ? `, type: '${type}'` : ''}${board ? '' : `, still: ${still}`} });

export default function Round() {
  const format = useFormat(visual);
  return (
    <Frame format={format}>
      ${board ? '<Storyboard src={film} size={formatOf(format)} />' : `<Film src={film} size={formatOf(format)} still={visual.still} label={${quoted(`${about}: the ${stage}`)}} />`}
    </Frame>
  );
}
`;
}
