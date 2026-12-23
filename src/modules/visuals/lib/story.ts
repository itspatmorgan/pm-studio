import type { Provider } from 'react';

// A story told by a project's own scenes: the words and the order, and nothing about how a scene looks. Each scene is a
// visual in the project, made better in its own versions, and the story shows whichever is picked. The build reads a
// storyboard's story from its file (readStory in declaration.ts), and Visuals draws it (StoryStage.tsx).
export type Moment = {
  /** The visual that shows it, by its folder in the project, such as `hero`. Left out while its scene is still to be made. */
  scene?: string;
  title: string;
  line?: string;
};
export type Story = { title: string; line?: string; moments: Moment[] };

/** A storyboard's story. Write it as plain literals, since the build reads it from the file without running it. */
export const defineStory = (story: Story): Story => story;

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

/** What a scene says to the storyboard around its preview, and what the storyboard says back (Stepped.tsx, StoryStage.tsx). */
export type StepsMessage =
  | { visuals: 'steps'; captioned: boolean; steps: { caption: string; ms: number }[]; current: number }
  | { visuals: 'key'; key: string }
  | { visuals: 'jump'; step: number };
/** The keys a storyboard answers, passed on from a scene that has the keyboard. */
export const STORY_KEYS = ['ArrowLeft', 'ArrowRight', 'Escape'];
