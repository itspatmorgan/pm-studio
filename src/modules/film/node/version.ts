// The view a round of a video is reviewed on, as a version of a visual (Visuals): the file's text, for make.ts to write.
import type { Stage } from './rounds.ts';

/** The Visuals format each shape is drawn at. */
const FORMAT: Record<string, string> = { wide: 'slide', screen: 'video-screen', square: 'social-square', tall: 'story' };

const quoted = (text: string) => `'${text.replace(/[\\']/g, '\\$&').replace(/\s+/g, ' ').trim()}'`;

const declaredIn = (source: string) => /defineVisual\(\{([\s\S]*?),?\s*\}\)/.exec(source);

/** What a version's file declares under a name, such as its direction or status. */
export function declared(source: string, key: string) {
  const [, single, double] = new RegExp(String.raw`\b${key}:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")`).exec(declaredIn(source)?.[1] ?? '') ?? [];
  return (single ?? double)?.replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c));
}

/** A version's file with what was said about it as its direction, which Visuals shows beside it. What they wrote there themselves stays, ahead of it. */
export function noted(source: string, note: string) {
  const found = declaredIn(source);
  if (!found) throw new Error('The round before has no defineVisual to keep a note in.');
  const before = declared(source, 'direction');
  if (before?.includes(note.trim())) return source;
  const rest = found[1].replace(/,?\s*\bdirection:\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/, '');
  return source.replace(found[0], () => `defineVisual({${rest}, direction: ${quoted([before, note].filter(Boolean).join(' '))} })`);
}

export function versionSource({ name, stage, shape, about, still, type, up, made }: { name: string; stage: Stage; shape: string; about: string; still: number; type?: string; up: string; made: string }) {
  const board = stage === 'storyboard';
  return `// Made with: pnpm film ${made} --add. Its next version is made the same way, from its script, not by copying this file.
import { ${board ? 'Storyboard' : 'Video'} } from '@module/film';
import { Frame, defineVisual, formatOf, useFormat } from '@module/visuals';
import video from '${up}/hosted-media/videos/${name}.${board ? 'json?url' : 'mp4'}';${board ? '' : `
import poster from '${up}/hosted-media/videos/${name}.jpg';`}

export const visual = defineVisual({ format: '${FORMAT[shape]}'${type ? `, type: '${type}'` : ''}${board ? '' : `, still: ${still}`} });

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
