import type { ComponentType, Provider } from 'react';
import type { VisualMeta } from './visual';

// A story told by a project's own scenes: the words and the order, and nothing about how a scene looks. Each scene is a
// visual in the project, made better in its own versions, and the story shows whichever is picked. So a storyboard's
// versions are about the telling, a scene's are about the picture, and a page or a film can be made from either.
export type Moment = {
  /** The visual that shows it, by its folder in the project, such as `hero`. Left out while its scene is still to be made. */
  scene?: string;
  title: string;
  line?: string;
};
export type Story = { title: string; line?: string; moments: Moment[] };

export const defineStory = (story: Story): Story => story;

/** A project's visuals as an eager `import.meta.glob` of their versions gives them: each version's view by its path. */
export type Scenes = Record<string, { default: ComponentType; visual?: VisualMeta }>;

/** What a scene that plays in steps hands to whatever shows it: each step's words and length, and how to work it. */
export type SceneSteps = {
  /** The current step's words, or none where the scene has nothing to say about them. */
  caption?: string;
  steps: { caption: string; ms: number }[];
  current: number;
  running: boolean;
  button: 'play' | 'pause' | 'replay' | null;
  jump: (step: number) => void;
  press: () => void;
};
/** How a design system's scenes hand up their steps: the provider of a context they call with them. */
export type StepsHost = Provider<((steps: SceneSteps | null) => void) | null>;

/** A visual's version to show: its pick, or its newest that isn't rejected while it has none. */
export function pickOf(scenes: Scenes, folder: string) {
  const versions = Object.keys(scenes)
    .filter(path => new RegExp(`(^|/)${folder}/v\\d+\\.tsx$`).test(path))
    .sort();
  const path =
    versions.find(p => scenes[p]!.visual?.status === 'selected') ??
    versions.filter(p => scenes[p]!.visual?.status !== 'rejected').at(-1) ??
    versions.at(-1);
  return path ? { version: path.slice(path.lastIndexOf('/') + 1, -4), format: scenes[path]!.visual?.format, View: scenes[path]!.default } : null;
}
